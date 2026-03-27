import { useState, useEffect } from "react";
import { useSimpleAuth } from "@/hooks/use-simple-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, User, Lock, Sparkles, ArrowRight, Shield, BarChart3, Users, MapPin } from "lucide-react";
import { useLocation } from "wouter";

export default function SimpleAuth() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const { login, isLoading, user } = useSimpleAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) {
      setLocation("/dashboard");
    }
  }, [user, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(username, password);
      setLocation("/dashboard");
    } catch (error) {
      // Error is handled by the auth context
    }
  };

  return (
    <div className="nova-backdrop min-h-screen flex items-center justify-center p-4">
      {/* Animated floating orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="nova-orb nova-orb-emerald" style={{ width: '500px', height: '500px', top: '-10%', right: '-5%' }} />
        <div className="nova-orb nova-orb-violet" style={{ width: '400px', height: '400px', bottom: '-10%', left: '-5%' }} />
        <div className="nova-orb nova-orb-cyan" style={{ width: '300px', height: '300px', top: '40%', left: '30%' }} />
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Login Form Card */}
        <div className="w-full max-w-md mx-auto lg:mx-0 lg:ml-auto order-2 lg:order-1">
          <div className="glass-card-gradient p-8 relative">
            {/* Card inner glow */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-20"
                style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.3), transparent)' }}
              />
            </div>

            <div className="relative z-10 space-y-6">
              {/* Logo */}
              <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mx-auto mb-3"
                  style={{
                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    boxShadow: '0 0 30px rgba(16, 185, 129, 0.3)',
                  }}
                >
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  Connexion <span className="nova-gradient-text">Nova</span>
                </h2>
                <p className="text-slate-400 text-sm">
                  Acc\u00e9dez \u00e0 votre portail de gestion
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Adresse email
                  </Label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <User className={`h-4 w-4 transition-colors duration-300 ${focusedField === 'email' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    </div>
                    <input
                      id="username"
                      type="email"
                      placeholder="votre@email.com"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full py-3 pl-11 pr-4 rounded-xl text-sm text-white placeholder-slate-500 transition-all duration-300 outline-none"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: focusedField === 'email'
                          ? '1px solid rgba(16, 185, 129, 0.5)'
                          : '1px solid rgba(255,255,255,0.06)',
                        boxShadow: focusedField === 'email'
                          ? '0 0 0 3px rgba(16, 185, 129, 0.1), 0 0 20px rgba(16, 185, 129, 0.05)'
                          : 'none',
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Mot de passe
                  </Label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <Lock className={`h-4 w-4 transition-colors duration-300 ${focusedField === 'password' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    </div>
                    <input
                      id="password"
                      type="password"
                      placeholder="Mot de passe"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full py-3 pl-11 pr-4 rounded-xl text-sm text-white placeholder-slate-500 transition-all duration-300 outline-none"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: focusedField === 'password'
                          ? '1px solid rgba(16, 185, 129, 0.5)'
                          : '1px solid rgba(255,255,255,0.06)',
                        boxShadow: focusedField === 'password'
                          ? '0 0 0 3px rgba(16, 185, 129, 0.1), 0 0 20px rgba(16, 185, 129, 0.05)'
                          : 'none',
                      }}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-60 group relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    boxShadow: '0 4px 20px rgba(16, 185, 129, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 8px 30px rgba(16, 185, 129, 0.4)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(16, 185, 129, 0.3)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connexion...
                    </>
                  ) : (
                    <>
                      Se connecter
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              {/* Footer */}
              <p className="text-center text-[11px] text-slate-500">
                Nova - Door to Door Solution
              </p>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center lg:text-left space-y-8 order-1 lg:order-2">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-emerald-400 mb-2"
              style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
            >
              <Sparkles className="h-3 w-3" />
              Plateforme Premium
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
              <span className="nova-gradient-text">Nova</span>
              <br />
              <span className="text-slate-300">Door to Door</span>
              <br />
              <span className="text-slate-400 text-3xl lg:text-4xl">Solution</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-md mx-auto lg:mx-0">
              Plateforme intelligente de gestion des agents et op\u00e9rations terrain
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto lg:mx-0">
            {[
              { icon: Users, label: "Gestion des Agents", sub: "Suivi en temps r\u00e9el", color: '#10B981' },
              { icon: BarChart3, label: "Analytics Avanc\u00e9s", sub: "Tableaux de bord", color: '#6366F1' },
              { icon: Shield, label: "S\u00e9curit\u00e9 Niveau Pro", sub: "Donn\u00e9es chiffr\u00e9es", color: '#06B6D4' },
              { icon: MapPin, label: "G\u00e9olocalisation", sub: "Cartes interactives", color: '#8B5CF6' },
            ].map((feature, i) => (
              <div
                key={i}
                className="glass-card p-4 group cursor-default"
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2 transition-all duration-300 group-hover:scale-110"
                  style={{ background: `${feature.color}15`, border: `1px solid ${feature.color}20` }}
                >
                  <feature.icon className="w-4 h-4" style={{ color: feature.color }} />
                </div>
                <h3 className="font-semibold text-sm text-white">{feature.label}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{feature.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
