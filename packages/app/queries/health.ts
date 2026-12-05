"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useApiHealth() {
  return useQuery({ queryKey: ["health"], queryFn: api.health });
}

export function useDbHealth() {
  return useQuery({ queryKey: ["health", "db"], queryFn: api.healthDb });
}
