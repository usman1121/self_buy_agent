// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createSupabaseClient } from "@/lib/supabase";
import { useToast } from "@/components/ui/toast";
import { 
  Sparkles, 
  Mail, 
  Lock, 
  ArrowRight, 
  Loader2, 
  Eye, 
  EyeOff,
  ShoppingBag,
  Github
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const supabase = createSupabaseClient();

  // Use static particle positions to avoid hydration mismatch
  const particlePositions = [
    { x: 100, y: 200 },
    { x: 250, y: 400 },
    { x: 400, y: 150 },
    { x: 550, y: 350 },
    { x: 700, y: 250 },
    { x: 850, y: 450 },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitting login form...");
    
    if (!supabase) {
      showToast("Supabase not configured", "error");
      return;
    }
    
    setLoading(true);
    console.log("Loading:", true);

    try {
      if (isSignUp) {
        const { error, data } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        showToast("Account created successfully!", "success");
        alert("Account created! Redirecting...");
        await new Promise(r => setTimeout(r, 500));
        window.location.replace("/dashboard");
      } else {
        const { error, data } = await supabase.auth.signInWithPassword({ email, password });
        console.log("Sign in result:", { error, data });
        if (error) throw error;
        if (data.session || data.user) {
          showToast("Login successful!", "success");
          alert("Login successful! Redirecting...");
          await new Promise(r => setTimeout(r, 500));
          window.location.replace("/dashboard");
        } else {
          showToast("Invalid credentials. Please try again.", "error");
        }
      }
    } catch (err: any) {
      showToast(err.message || "An error occurred. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setEmail("");
    setPassword("");
  };

  if (!supabase) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="border shadow-lg">
          <CardContent className="p-8 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto">
              <AlertCircle className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Configuration Required</h3>
              <p className="text-sm text-muted-foreground mt-1">Please configure Supabase in your environment variables</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-950">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/20 via-purple-500/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-blue-500/20 via-primary/10 to-transparent rounded-full blur-3xl animate-pulse delay-700" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-2xl" />
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particlePositions.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute h-2 w-2 rounded-full bg-primary/30"
            initial={{ x: pos.x, y: pos.y }}
            animate={{ 
              y: [pos.y, pos.y - 30, pos.y],
              opacity: [0.2, 0.8, 0.2]
            }}
            transition={{ 
              duration: 3 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.3
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 shadow-xl shadow-primary/20 mb-4">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Buyer Agent</h1>
          <p className="text-slate-400 mt-2 text-sm">Autonomous AI Shopping Assistant</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-xl">
            <CardHeader className="space-y-1 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">
                    {isSignUp ? "Create Account" : "Welcome Back"}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground mt-1">
                    {isSignUp 
                      ? "Start your autonomous shopping journey" 
                      : "Sign in to manage your orders"}
                  </CardDescription>
                </div>
                <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center">
                  {isSignUp ? (
                    <ShoppingBag className="h-5 w-5 text-slate-600" />
                  ) : (
                    <Lock className="h-5 w-5 text-slate-600" />
                  )}
                </div>
              </div>
</CardHeader>
            
            <CardContent className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                    Email Address
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-semibold text-slate-700">
                      Password
                    </Label>
                    {!isSignUp && (
                      <button type="button" className="text-xs text-primary hover:text-primary/80 font-medium transition-colors">
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={isSignUp ? "Create a strong password" : "Enter your password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 h-11 bg-slate-50 border-slate-200 focus:bg-white focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {isSignUp && (
                    <p className="text-xs text-muted-foreground">
                      Must be at least 6 characters long
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-11 text-sm font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {isSignUp ? "Creating account..." : "Signing in..."}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      {isSignUp ? "Create Account" : "Sign In"}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <Button 
                variant="outline" 
                className="w-full h-11 text-sm font-medium hover:bg-slate-50"
                onClick={() => {
                  // Add OAuth logic here
                  setError("OAuth coming soon!");
                }}
              >
                <Github className="h-4 w-4 mr-2" />
                GitHub
              </Button>

              <div className="text-center pt-2">
                <button 
                  type="button"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
                  onClick={toggleMode}
                >
                  {isSignUp ? (
                    <span>Already have an account? <span className="text-primary">Sign in</span></span>
                  ) : (
                    <span>Don't have an account? <span className="text-primary">Sign up</span></span>
                  )}
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-slate-500 mt-8"
        >
          By continuing, you agree to our Terms of Service and Privacy Policy
        </motion.p>
      </div>
    </div>
  );
}