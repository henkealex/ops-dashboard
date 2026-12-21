import { createFileRoute } from "@tanstack/react-router";
import { LageApp } from "@/components/lage-app";

export const Route = createFileRoute("/")({ component: LageApp });
