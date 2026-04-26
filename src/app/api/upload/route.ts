import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { saveLocalUpload } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { publicPath, filename, size } = await saveLocalUpload(
    buffer,
    file.name,
    file.type || "application/octet-stream",
  );

  await prisma.mediaAsset.create({
    data: {
      filename,
      mimeType: file.type || "application/octet-stream",
      size,
      path: publicPath,
      createdBy: session.user.id,
    },
  });

  return NextResponse.json({ url: publicPath });
}
