import React from "react";
import TrainingList from "@/components/lms/training-list";
import Layout from "@/components/layout";

const Training: React.FC = () => {
  return (
    <Layout>
      <div>
        <TrainingList />
      </div>
    </Layout>
  );
};

export default Training;
