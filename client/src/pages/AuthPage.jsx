import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import useAction from "../hooks/useAction";
import { ErrorText } from "../components/ui";

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { busy, error, run } = useAction();
  const isRegister = mode === "register";
  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value })
  });

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate("/workspaces");
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-teal-950 px-4">
      <form onSubmit={submit} className="panel w-full max-w-md space-y-4 p-8">
        <div>
          <h1 className="text-3xl font-extrabold">CivicTrack</h1>
          <p className="mt-1 text-stone-600">Report a problem and follow it until it is fixed.</p>
        </div>
        {isRegister && (
          <input className="field" aria-label="Full name" placeholder="Full name" required minLength={2} maxLength={50} {...bind("name")} />
        )}
        <input className="field" type="email" aria-label="Email address" placeholder="Email address" required {...bind("email")} />
        <input className="field" type="password" aria-label="Password" placeholder={isRegister ? "Password (8 characters or more)" : "Password"} required minLength={isRegister ? 8 : 1} {...bind("password")} />
        <ErrorText>{error}</ErrorText>
        <button className="btn w-full" disabled={busy}>
          {busy ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
        </button>
        <p className="text-center text-sm">
          <Link className="font-semibold text-teal-800 underline" to={isRegister ? "/login" : "/register"}>
            {isRegister ? "I already have an account" : "Create an account"}
          </Link>
        </p>
      </form>
    </div>
  );
}
