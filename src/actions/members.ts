"use server";

import { revalidatePath } from "next/cache";
import { collection, addDoc, doc, updateDoc, deleteDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase-config";
import type { Member } from "@/types";

export async function addMemberAction(
  data: Omit<Member, "id" | "statusPresenca">
): Promise<{ success: boolean; data?: Member, error?: string }> {
  try {
    const newMemberData = { ...data, statusPresenca: true };
    const docRef = await addDoc(collection(db, "membros"), newMemberData);
    revalidatePath("/dashboard/members");
    revalidatePath("/dashboard/report/new");
    return { success: true, data: { id: docRef.id, ...newMemberData } };
  } catch (e) {
    console.error("Error adding document: ", e);
    return { success: false, error: "Failed to add member." };
  }
}

export async function updateMemberAction(
  member: Member
): Promise<{ success: boolean; data?: Member, error?: string }> {
  try {
    const memberRef = doc(db, "membros", member.id);
    const { id, ...dataToUpdate } = member;
    await updateDoc(memberRef, dataToUpdate);
    revalidatePath("/dashboard/members");
    revalidatePath("/dashboard/report/new");
    return { success: true, data: member };
  } catch (e) {
    console.error("Error updating document: ", e);
    return { success: false, error: "Failed to update member." };
  }
}

export async function deleteMemberAction(
  id: string
): Promise<{ success: boolean, error?: string }> {
  try {
    await deleteDoc(doc(db, "membros", id));
    revalidatePath("/dashboard/members");
    revalidatePath("/dashboard/report/new");
    return { success: true };
  } catch (e) {
    console.error("Error deleting document: ", e);
    return { success: false, error: "Failed to delete member." };
  }
}
