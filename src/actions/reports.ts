"use server";

import { collection, addDoc, Timestamp, writeBatch, doc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase-config";
import type { Report } from "@/types";

type ReportInput = Omit<Report, "id" | "data" | "createdAt">;

export async function createReportAction(
  data: ReportInput
): Promise<{ success: boolean; data?: Report; error?: string }> {
  try {
    const now = Timestamp.now();
    const newReport: Omit<Report, "id"> = {
      ...data,
      data: now,
      createdAt: now,
    };
    
    // Use a batch to perform multiple writes atomically
    const batch = writeBatch(db);

    // 1. Add the new report
    const reportRef = doc(collection(db, "reports"));
    batch.set(reportRef, newReport);

    // 2. Update status of absent members
    if (data.ausentes && data.ausentes.length > 0) {
      data.ausentes.forEach(memberId => {
        const memberRef = doc(db, "membros", memberId);
        batch.update(memberRef, { statusPresenca: false });
      });
    }

    // 3. Update status of present members
    // This is optional but good for data consistency. Assuming all non-absent are present.
    // To do this, we need all member IDs. This should be fetched on the server side for security.
    // For now, we will skip this to avoid another read operation here. The status can be toggled on the members page.

    await batch.commit();

    revalidatePath("/dashboard/reports");
    revalidatePath("/dashboard/members");
    revalidatePath("/dashboard");

    return { success: true, data: { id: reportRef.id, ...newReport } };
  } catch (error: any) {
    console.error("Error creating report:", error);
    return { success: false, error: "Falha ao criar o relatório." };
  }
}
