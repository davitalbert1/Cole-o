import { NextResponse } from "next/server";
import { services } from "@/lib/prisma";

export async function GET() {
  try {
    const prisma = services.getPrisma();

    const items = await prisma.item.findMany({
      include: { images: true, tags: true },
    });

    const jsonData = JSON.stringify(items, null, 2);

    return new NextResponse(jsonData, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="database_dump.json"',
      },
    });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
