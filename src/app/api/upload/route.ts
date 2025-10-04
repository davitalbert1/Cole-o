import { NextResponse } from "next/server";
import { services } from "@/lib/prisma";
import { Photo } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const prisma = services.getPrisma();
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ status: 400 });

    const text = await file.text();
    const data = JSON.parse(text);

    if (!Array.isArray(data) || data.length === 0)
      return NextResponse.json({ status: 400 });

    for (const item of data) {
      if (!item.name || !item.description || !item.date)
        return NextResponse.json({ status: 400 });

      const existingItem = await prisma.item.findUnique({
        where: { name: item.name },
        include: { images: true },
      });

      if (existingItem) {
        await prisma.item.update({
          where: { id: existingItem.id },
          data: {
            name: item.name,
            description: item.description,
            date: item.date,
            images: {
              deleteMany: {},
              create: Array.isArray(item.images)
                ? item.images.map((image: Photo) => ({ photo: image.photo }))
                : [],
            },
          },
        });
      } else {
        await prisma.item.create({
          data: {
            name: item.name,
            description: item.description,
            date: item.date,
            images: {
              create: Array.isArray(item.images)
                ? item.images.map((image: Photo) => ({ photo: image.photo }))
                : [],
            },
          },
        });
      }
    }

    return NextResponse.json({ status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
