import { supabaseAdmin } from "@/lib/supabase";

const BUCKET = "lab-reports";

export async function uploadLabReportFile(
    userId: string,
    reportId: string,
    buffer: Buffer,
    fileName: string,
) {
    const path = `${userId}/${reportId}-${fileName}`;
    const { error } = await supabaseAdmin.storage
        .from(BUCKET)
        .upload(path, buffer, {
            contentType: "application/pdf",
            upsert: false,
        });
    if (error) throw error;
    return path;
}

export async function deleteUserLabFiles(userId: string): Promise<number> {
    const { data, error } = await supabaseAdmin.storage
        .from(BUCKET)
        .list(userId, { limit: 1000 });
    if (error) throw error;
    if (!data || data.length === 0) return 0;

    const paths = data.map((file) => `${userId}/${file.name}`);
    const { error: removeError } = await supabaseAdmin.storage
        .from(BUCKET)
        .remove(paths);
    if (removeError) throw removeError;
    return paths.length;
}
