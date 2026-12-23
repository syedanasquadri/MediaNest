import { Dashboard } from "./pages/dashboard";
import { Home } from "./pages/Home";
import { Signin } from "./pages/Signin";
import { Signup } from "./pages/Signup";
import { ShareView } from "./pages/ShareView";
import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { getToken } from "./lib/auth";

function RequireAuth({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  if (getToken()) return children;
  return <Navigate to={`/signin?next=${encodeURIComponent(pathname + search)}`} replace />;
}

function App(){
 return <BrowserRouter>
  <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/signup" element={<Signup/>}/>
    <Route path="/signin" element={<Signin/>}/>
    <Route path="/dashboard" element={<RequireAuth><Dashboard/></RequireAuth>}/>
    <Route path="/share/:shareLink" element={<ShareView/>}/>
  </Routes>
  </BrowserRouter>
}

export default App