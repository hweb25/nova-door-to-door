import { Router, Request, Response } from "express";
import { supabase } from "../supabase";

export const hrRouter = Router();

// ============================================================
// HIERARCHY LEVELS
// ============================================================

// GET /api/hr/hierarchy-levels - list all hierarchy levels
hrRouter.get("/api/hr/hierarchy-levels", async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from("hierarchy_levels")
      .select("*")
      .order("rank_order", { ascending: true });

    if (error) {
      console.error("Error fetching hierarchy levels:", error);
      return res.status(500).json({ error: "Failed to fetch hierarchy levels" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error fetching hierarchy levels:", error);
    res.status(500).json({ error: "Failed to fetch hierarchy levels" });
  }
});

// ============================================================
// ORG CHART
// ============================================================

// GET /api/hr/org-chart - get org chart data
hrRouter.get("/api/hr/org-chart", async (_req: Request, res: Response) => {
  try {
    // Get all users with hierarchy info
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id, username, full_name, email, role, profile_image, hierarchy_level_id, reports_to")
      .order("id", { ascending: true });

    if (usersError) {
      console.error("Error fetching users for org chart:", usersError);
      return res.status(500).json({ error: "Failed to fetch org chart data" });
    }

    // Get hierarchy levels for display names
    const { data: levels } = await supabase
      .from("hierarchy_levels")
      .select("id, name, display_name, display_name_fr, rank_order");

    // Get org_hierarchy entries for team/department info
    const { data: orgEntries } = await supabase
      .from("org_hierarchy")
      .select("*")
      .eq("is_active", true);

    // Build lookup maps
    const levelMap: Record<number, any> = {};
    (levels || []).forEach((l: any) => { levelMap[l.id] = l; });

    const orgMap: Record<number, any> = {};
    (orgEntries || []).forEach((o: any) => { orgMap[o.user_id] = o; });

    // Merge data
    const orgChart = (users || []).map((user: any) => ({
      ...user,
      hierarchy_level: levelMap[user.hierarchy_level_id] || null,
      org_info: orgMap[user.id] || null,
    }));

    res.json(orgChart);
  } catch (error) {
    console.error("Error fetching org chart:", error);
    res.status(500).json({ error: "Failed to fetch org chart" });
  }
});

// ============================================================
// AGENTS
// ============================================================

// GET /api/hr/agents - list all agents with hierarchy info
hrRouter.get("/api/hr/agents", async (req: Request, res: Response) => {
  try {
    const { status, department, hierarchy_level_id } = req.query;

    let query = supabase
      .from("users")
      .select("id, username, full_name, email, role, profile_image, hierarchy_level_id, reports_to, created_at")
      .order("id", { ascending: true });

    if (status) {
      query = query.eq("role", status as string);
    }

    const { data: users, error } = await query;

    if (error) {
      console.error("Error fetching agents:", error);
      return res.status(500).json({ error: "Failed to fetch agents" });
    }

    // Enrich with hierarchy level info and employee profiles
    const { data: levels } = await supabase.from("hierarchy_levels").select("*");
    const { data: profiles } = await supabase.from("employee_profiles").select("*");
    const { data: orgEntries } = await supabase.from("org_hierarchy").select("*").eq("is_active", true);

    const levelMap: Record<number, any> = {};
    (levels || []).forEach((l: any) => { levelMap[l.id] = l; });

    const profileMap: Record<number, any> = {};
    (profiles || []).forEach((p: any) => { profileMap[p.user_id] = p; });

    const orgMap: Record<number, any> = {};
    (orgEntries || []).forEach((o: any) => { orgMap[o.user_id] = o; });

    let agents = (users || []).map((user: any) => ({
      ...user,
      hierarchy_level: levelMap[user.hierarchy_level_id] || null,
      employee_profile: profileMap[user.id] || null,
      org_info: orgMap[user.id] || null,
    }));

    // Apply filters that depend on joined data
    if (department) {
      agents = agents.filter((a: any) => a.org_info?.department === department);
    }
    if (hierarchy_level_id) {
      agents = agents.filter((a: any) => a.hierarchy_level_id === Number(hierarchy_level_id));
    }

    res.json(agents);
  } catch (error) {
    console.error("Error fetching agents:", error);
    res.status(500).json({ error: "Failed to fetch agents" });
  }
});

// GET /api/hr/agents/:id - agent detail with full profile
hrRouter.get("/api/hr/agents/:id", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid agent ID" });
    }

    const { data: user, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: "Agent not found" });
    }

    // Get related data in parallel
    const [profileRes, orgRes, trainingsRes, assignmentsRes, levelRes] = await Promise.all([
      supabase.from("employee_profiles").select("*").eq("user_id", userId).single(),
      supabase.from("org_hierarchy").select("*").eq("user_id", userId).eq("is_active", true).single(),
      supabase.from("training_enrollments").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("company_assignments").select("*").eq("user_id", userId).order("start_date", { ascending: false }),
      user.hierarchy_level_id
        ? supabase.from("hierarchy_levels").select("*").eq("id", user.hierarchy_level_id).single()
        : Promise.resolve({ data: null }),
    ]);

    res.json({
      ...user,
      employee_profile: profileRes.data || null,
      org_info: orgRes.data || null,
      hierarchy_level: levelRes.data || null,
      training_enrollments: trainingsRes.data || [],
      company_assignments: assignmentsRes.data || [],
    });
  } catch (error) {
    console.error("Error fetching agent detail:", error);
    res.status(500).json({ error: "Failed to fetch agent detail" });
  }
});

// GET /api/hr/agents/:id/statistics - agent performance stats
hrRouter.get("/api/hr/agents/:id/statistics", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid agent ID" });
    }

    // Get collector data for this user
    const { data: collector } = await supabase
      .from("collectors")
      .select("*")
      .eq("user_id", userId)
      .single();

    // Get donations count
    const { count: donationsCount } = await supabase
      .from("donations")
      .select("*", { count: "exact", head: true })
      .eq("collector_id", collector?.id || -1);

    // Get training progress
    const { data: trainings } = await supabase
      .from("training_enrollments")
      .select("*")
      .eq("user_id", userId);

    const completedTrainings = (trainings || []).filter((t: any) => t.status === "completed").length;
    const totalTrainings = (trainings || []).length;

    // Get active company assignments
    const { count: activeAssignments } = await supabase
      .from("company_assignments")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "active");

    res.json({
      user_id: userId,
      collector_id: collector?.id || null,
      total_collected: collector?.total_collected || "0.00",
      donations_count: donationsCount || 0,
      training_completed: completedTrainings,
      training_total: totalTrainings,
      training_completion_rate: totalTrainings > 0 ? Math.round((completedTrainings / totalTrainings) * 100) : 0,
      active_assignments: activeAssignments || 0,
      status: collector?.status || "inactive",
    });
  } catch (error) {
    console.error("Error fetching agent statistics:", error);
    res.status(500).json({ error: "Failed to fetch agent statistics" });
  }
});

// PUT /api/hr/agents/:id/profile - update employee profile
hrRouter.put("/api/hr/agents/:id/profile", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid agent ID" });
    }

    const updateData = { ...req.body, updated_at: new Date().toISOString() };
    delete updateData.id;
    delete updateData.user_id;
    delete updateData.created_at;

    // Upsert: update if exists, insert if not
    const { data: existing } = await supabase
      .from("employee_profiles")
      .select("id")
      .eq("user_id", userId)
      .single();

    let result;
    if (existing) {
      result = await supabase
        .from("employee_profiles")
        .update(updateData)
        .eq("user_id", userId)
        .select()
        .single();
    } else {
      result = await supabase
        .from("employee_profiles")
        .insert({ ...updateData, user_id: userId })
        .select()
        .single();
    }

    if (result.error) {
      console.error("Error updating employee profile:", result.error);
      return res.status(500).json({ error: "Failed to update employee profile" });
    }

    res.json(result.data);
  } catch (error) {
    console.error("Error updating employee profile:", error);
    res.status(500).json({ error: "Failed to update employee profile" });
  }
});

// ============================================================
// CANDIDATES
// ============================================================

// GET /api/hr/candidates - list candidates with optional filters
hrRouter.get("/api/hr/candidates", async (req: Request, res: Response) => {
  try {
    const { status, pipeline_stage, source } = req.query;

    let query = supabase
      .from("candidates")
      .select("*")
      .order("applied_at", { ascending: false });

    if (status) query = query.eq("status", status as string);
    if (pipeline_stage) query = query.eq("pipeline_stage", pipeline_stage as string);
    if (source) query = query.eq("source", source as string);

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching candidates:", error);
      return res.status(500).json({ error: "Failed to fetch candidates" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error fetching candidates:", error);
    res.status(500).json({ error: "Failed to fetch candidates" });
  }
});

// POST /api/hr/candidates - create candidate
hrRouter.post("/api/hr/candidates", async (req: Request, res: Response) => {
  try {
    const { first_name, last_name, email, phone, resume_url, source, position_applied, notes } = req.body;

    if (!first_name || !last_name) {
      return res.status(400).json({ error: "first_name and last_name are required" });
    }

    const { data, error } = await supabase
      .from("candidates")
      .insert({
        first_name,
        last_name,
        email: email || null,
        phone: phone || null,
        resume_url: resume_url || null,
        source: source || "direct",
        status: "active",
        pipeline_stage: "applied",
        position_applied: position_applied || null,
        notes: notes || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating candidate:", error);
      return res.status(500).json({ error: "Failed to create candidate" });
    }
    res.status(201).json(data);
  } catch (error) {
    console.error("Error creating candidate:", error);
    res.status(500).json({ error: "Failed to create candidate" });
  }
});

// PUT /api/hr/candidates/:id - update candidate
hrRouter.put("/api/hr/candidates/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid candidate ID" });
    }

    const updateData = { ...req.body, updated_at: new Date().toISOString() };
    delete updateData.id;
    delete updateData.created_at;

    const { data, error } = await supabase
      .from("candidates")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating candidate:", error);
      return res.status(500).json({ error: "Failed to update candidate" });
    }
    if (!data) {
      return res.status(404).json({ error: "Candidate not found" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error updating candidate:", error);
    res.status(500).json({ error: "Failed to update candidate" });
  }
});

// PUT /api/hr/candidates/:id/advance - advance pipeline stage
hrRouter.put("/api/hr/candidates/:id/advance", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid candidate ID" });
    }

    const pipelineStages = ["applied", "screening", "interview", "offer", "hired"];

    // Get current candidate
    const { data: candidate, error: fetchError } = await supabase
      .from("candidates")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !candidate) {
      return res.status(404).json({ error: "Candidate not found" });
    }

    const currentIndex = pipelineStages.indexOf(candidate.pipeline_stage);
    if (currentIndex === -1 || currentIndex >= pipelineStages.length - 1) {
      return res.status(400).json({
        error: "Cannot advance pipeline stage",
        current_stage: candidate.pipeline_stage,
      });
    }

    const nextStage = pipelineStages[currentIndex + 1];

    const { data, error } = await supabase
      .from("candidates")
      .update({
        pipeline_stage: nextStage,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error advancing candidate:", error);
      return res.status(500).json({ error: "Failed to advance candidate" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error advancing candidate:", error);
    res.status(500).json({ error: "Failed to advance candidate" });
  }
});

// ============================================================
// TRAINING ENROLLMENTS
// ============================================================

// GET /api/hr/training-enrollments - list enrollments
hrRouter.get("/api/hr/training-enrollments", async (req: Request, res: Response) => {
  try {
    const { user_id, status, course_type } = req.query;

    let query = supabase
      .from("training_enrollments")
      .select("*")
      .order("created_at", { ascending: false });

    if (user_id) query = query.eq("user_id", Number(user_id));
    if (status) query = query.eq("status", status as string);
    if (course_type) query = query.eq("course_type", course_type as string);

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching training enrollments:", error);
      return res.status(500).json({ error: "Failed to fetch training enrollments" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error fetching training enrollments:", error);
    res.status(500).json({ error: "Failed to fetch training enrollments" });
  }
});

// POST /api/hr/training-enrollments - create enrollment
hrRouter.post("/api/hr/training-enrollments", async (req: Request, res: Response) => {
  try {
    const { user_id, course_name, course_type, is_onboarding } = req.body;

    if (!user_id || !course_name) {
      return res.status(400).json({ error: "user_id and course_name are required" });
    }

    const { data, error } = await supabase
      .from("training_enrollments")
      .insert({
        user_id,
        course_name,
        course_type: course_type || "general",
        status: "enrolled",
        progress_percent: 0,
        is_onboarding: is_onboarding || false,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating training enrollment:", error);
      return res.status(500).json({ error: "Failed to create training enrollment" });
    }
    res.status(201).json(data);
  } catch (error) {
    console.error("Error creating training enrollment:", error);
    res.status(500).json({ error: "Failed to create training enrollment" });
  }
});

// PUT /api/hr/training-enrollments/:id - update enrollment
hrRouter.put("/api/hr/training-enrollments/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid enrollment ID" });
    }

    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.created_at;

    // Auto-set completed_at if status changes to completed
    if (updateData.status === "completed" && !updateData.completed_at) {
      updateData.completed_at = new Date().toISOString();
      updateData.progress_percent = 100;
    }

    // Auto-set started_at if status changes to in_progress
    if (updateData.status === "in_progress" && !updateData.started_at) {
      updateData.started_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("training_enrollments")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating training enrollment:", error);
      return res.status(500).json({ error: "Failed to update training enrollment" });
    }
    if (!data) {
      return res.status(404).json({ error: "Enrollment not found" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error updating training enrollment:", error);
    res.status(500).json({ error: "Failed to update training enrollment" });
  }
});

// ============================================================
// COMPANY ASSIGNMENTS
// ============================================================

// GET /api/hr/company-assignments - list assignments
hrRouter.get("/api/hr/company-assignments", async (req: Request, res: Response) => {
  try {
    const { user_id, status } = req.query;

    let query = supabase
      .from("company_assignments")
      .select("*")
      .order("start_date", { ascending: false });

    if (user_id) query = query.eq("user_id", Number(user_id));
    if (status) query = query.eq("status", status as string);

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching company assignments:", error);
      return res.status(500).json({ error: "Failed to fetch company assignments" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error fetching company assignments:", error);
    res.status(500).json({ error: "Failed to fetch company assignments" });
  }
});

// POST /api/hr/company-assignments - create assignment
hrRouter.post("/api/hr/company-assignments", async (req: Request, res: Response) => {
  try {
    const { user_id, company_name, campaign_name, assigned_by, start_date, end_date } = req.body;

    if (!user_id || !company_name) {
      return res.status(400).json({ error: "user_id and company_name are required" });
    }

    const { data, error } = await supabase
      .from("company_assignments")
      .insert({
        user_id,
        company_name,
        campaign_name: campaign_name || null,
        assigned_by: assigned_by || null,
        start_date: start_date || new Date().toISOString().split("T")[0],
        end_date: end_date || null,
        status: "active",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating company assignment:", error);
      return res.status(500).json({ error: "Failed to create company assignment" });
    }
    res.status(201).json(data);
  } catch (error) {
    console.error("Error creating company assignment:", error);
    res.status(500).json({ error: "Failed to create company assignment" });
  }
});

// ============================================================
// EMPLOYEE PROFILES
// ============================================================

// GET /api/hr/employee-profiles/:userId - get profile
hrRouter.get("/api/hr/employee-profiles/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const { data, error } = await supabase
      .from("employee_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Error fetching employee profile:", error);
      return res.status(500).json({ error: "Failed to fetch employee profile" });
    }
    if (!data) {
      return res.status(404).json({ error: "Employee profile not found" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error fetching employee profile:", error);
    res.status(500).json({ error: "Failed to fetch employee profile" });
  }
});

// PUT /api/hr/employee-profiles/:userId - update profile
hrRouter.put("/api/hr/employee-profiles/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const updateData = { ...req.body, updated_at: new Date().toISOString() };
    delete updateData.id;
    delete updateData.user_id;
    delete updateData.created_at;

    // Upsert logic
    const { data: existing } = await supabase
      .from("employee_profiles")
      .select("id")
      .eq("user_id", userId)
      .single();

    let result;
    if (existing) {
      result = await supabase
        .from("employee_profiles")
        .update(updateData)
        .eq("user_id", userId)
        .select()
        .single();
    } else {
      result = await supabase
        .from("employee_profiles")
        .insert({ ...updateData, user_id: userId })
        .select()
        .single();
    }

    if (result.error) {
      console.error("Error updating employee profile:", result.error);
      return res.status(500).json({ error: "Failed to update employee profile" });
    }
    res.json(result.data);
  } catch (error) {
    console.error("Error updating employee profile:", error);
    res.status(500).json({ error: "Failed to update employee profile" });
  }
});
