import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import type { PracticeAreaSlug } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") as PracticeAreaSlug | null;
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const language = (searchParams.get("language") || "").trim().toLowerCase();

  const db = readDb();
  let lawyers = db.lawyers;

  if (category) {
    lawyers = lawyers.filter((l) => l.practiceAreas.includes(category));
  }

  if (language) {
    lawyers = lawyers.filter((l) =>
      l.languages.some((lang) => lang.toLowerCase() === language)
    );
  }

  if (search) {
    lawyers = lawyers.filter(
      (l) =>
        l.name.toLowerCase().includes(search) ||
        l.city.toLowerCase().includes(search) ||
        l.barCouncilId.toLowerCase().includes(search) ||
        l.courtAffiliation.toLowerCase().includes(search)
    );
  }

  return NextResponse.json({ lawyers });
}
