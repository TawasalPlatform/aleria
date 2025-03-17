"use server";

import lz from "lz-string";
import { redirect } from "next/navigation";

export interface User {
  name: string;
  role: string;
  team: string;
  email: string;
}

export async function add(formData: FormData) {
  const names = formData.getAll("name[]");
  const roles = formData.getAll("role[]");
  const teams = formData.getAll("team[]");
  const emails = formData.getAll("email[]");

  const people = names.map((name, index) => ({
    name,
    role: roles[index],
    team: teams[index],
    email: emails[index],
  }));

  redirect(
    `/onboarding/people?c=${lz.compressToEncodedURIComponent(JSON.stringify(people))}`,
  );
}

export async function submit(c: string) {
  redirect(`/onboarding/people/review?c=${c}`);
}

export async function deletePeople(index: number, people: User[]) {
  const updatedPeople = people.filter((_, i) => i !== index);

  redirect(
    `/onboarding/people?c=${lz.compressToEncodedURIComponent(JSON.stringify(updatedPeople))}`,
  );
}
