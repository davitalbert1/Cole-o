import { NextResponse } from "next/server";
import { services } from "@/lib/prisma";
import { TagItem } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const prisma = services.getPrisma();
    const { name, description, date, images, tags } = await req.json();

    if (!(name || description || date || images) || images.length === 0)
      return NextResponse.json({ status: 400 });

    await prisma.item.create({
      data: {
        name,
        description,
        date,
        images: { create: images.map((photo: string) => ({ photo })) },
        tags: {
          create: tags.map((name: string) => ({
            tag: {
              connectOrCreate: {
                where: { name },
                create: { name },
              },
            },
          })),
        },
      },
    });
    return NextResponse.json({ status: 201 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}

export async function GET() {
  try {
    const prisma = services.getPrisma();
    const items = await prisma.item.findMany({
      include: {
        images: true,
        tags: { include: { tag: true } },
      },
    });

    const formattedItems = items.map((item: { tags: TagItem[] }) => ({
      ...item,
      tags: item.tags.map((tagItem) => ({
        id: tagItem.tag.id,
        name: tagItem.tag.name,
      })),
    }));

    return NextResponse.json(formattedItems, { status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
