import { NextResponse } from "next/server";
import { services } from "@/lib/prisma";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = services.getPrisma();
    const { id: idParam } = await context.params;
    const tagId = Number(idParam);

    if (isNaN(tagId)) return NextResponse.json({ status: 400 });

    const tag = await prisma.tag.findUnique({ where: { id: tagId } });
    if (!tag) return NextResponse.json({ status: 404 });

    await prisma.tag.delete({ where: { id: tagId } });

    return NextResponse.json({ status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
