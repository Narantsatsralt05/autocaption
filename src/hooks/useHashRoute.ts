import { useEffect, useState } from "react";

export type Route = { page: "home" } | { page: "editor"; projectId: string };

function parse(hash: string): Route {
  const match = /^#\/p\/([\w-]+)/.exec(hash);
  return match ? { page: "editor", projectId: match[1] } : { page: "home" };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export const navigate = (path: string) => {
  window.location.hash = path;
};
