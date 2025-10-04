import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Item, Tag } from "@/lib/types";
import { useTranslation } from "react-i18next";

interface Props {
  selectedItem: Item | null;
  setSelectedItem: (item: Item | null) => void;
}

export function ItemDialog({ selectedItem, setSelectedItem }: Props) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [editedItem, setEditedItem] = useState<Item | null>(selectedItem);
  const { t } = useTranslation();

  useEffect(() => {
    setEditedItem(selectedItem);
  }, [selectedItem]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch("/api/Tag");

        if (!response.ok) return toast.error(t("Erro ao buscar as tags."));

        const tagsData = await response.json();
        setAllTags(tagsData);
      } catch {
        toast.error(t("Erro ao buscar tags."));
      }
    };

    fetchTags();
  }, [t]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result as string;
      setEditedItem((prev) => ({
        ...prev!,
        images: [...(prev?.images || []), { photo: base64String }],
      }));
    };
  };

  const handleDeleteImage = (index: number) => {
    setEditedItem((prev) => ({
      ...prev!,
      images: prev?.images.filter((_, i) => i !== index) || [],
    }));
  };

  const handleSave = async () => {
    if (!editedItem) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/${selectedItem?.id}/Item`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editedItem),
      });

      if (response.ok) {
        const updatedData = await response.json();
        fetchSelectedItem();
        setSelectedItem(updatedData);
        setIsEditing(false);
        toast.success(t("Sucesso ao salvar"));
      } else {
        toast.error(t("Erro ao salvar"));
      }
    } catch {
      toast.error(t("Erro ao salvar o item."));
    } finally {
      setIsEditing(false);
      setLoading(false);
    }
  };

  const fetchSelectedItem = async () => {
    if (!selectedItem?.id) return;

    try {
      const res = await fetch(`/api/${selectedItem.id}/Item`);
      if (res.ok) {
        const freshItem = await res.json();
        setEditedItem(freshItem);
        setSelectedItem(freshItem);
      }
    } catch {
      toast.error(t("Erro ao buscar item atualizado"));
    }
  };

  return (
    <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
      <DialogContent className="h-[90%] overflow-auto bg-card text-gray-200">
        <DialogHeader className="flex flex-col gap-2">
          <div className="flex justify-between">
            <div>
              {isEditing ? (
                <Input
                  value={editedItem?.name || ""}
                  onChange={(e) =>
                    setEditedItem({ ...editedItem!, name: e.target.value })
                  }
                  className="text-lg font-bold bg-transparent border-b border-gray-500"
                />
              ) : (
                <DialogTitle>{selectedItem?.name}</DialogTitle>
              )}
              {isEditing ? (
                <Input
                  type="text"
                  value={editedItem?.date || ""}
                  onChange={(e) =>
                    setEditedItem({ ...editedItem!, date: e.target.value })
                  }
                  className="text-gray-400 bg-transparent border-b border-gray-500 mt-4"
                />
              ) : (
                <DialogDescription className="text-gray-400">
                  {t("Ano")}: {selectedItem?.date}
                </DialogDescription>
              )}
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button
                    disabled={loading}
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                  >
                    {loading ? t("Carregando...") : t("Cancelar")}
                  </Button>
                  <Button
                    disabled={loading}
                    variant="secondary"
                    onClick={handleSave}
                  >
                    {loading ? t("Carregando...") : t("Salvar")}
                  </Button>
                </>
              ) : (
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                  {t("Editar")}
                </Button>
              )}
              <Button
                variant="destructive"
                onClick={() => setSelectedItem(null)}
              >
                <X />
              </Button>
            </div>
          </div>
        </DialogHeader>
        {isEditing ? (
          <Textarea
            value={editedItem?.description || ""}
            onChange={(e) =>
              setEditedItem({ ...editedItem!, description: e.target.value })
            }
            className="text-gray-300 bg-transparent border border-gray-500 p-2"
          />
        ) : (
          <div className="text-main mt-4 bg-muted p-2 rounded">
            {selectedItem?.description}
          </div>
        )}
        {isEditing ? (
          <div className="mt-4">
            <p className="text-sm text-gray-400 mb-2">{t("Editar Tags")}:</p>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const isSelected = editedItem?.tags?.some(
                  (t) => t.id === tag.id
                );
                return (
                  <button
                    key={tag.id}
                    onClick={() => {
                      setEditedItem((prev) => {
                        const updatedTags = isSelected
                          ? prev!.tags?.filter((t) => t.id !== tag.id)
                          : [...(prev?.tags || []), tag];

                        return { ...prev!, tags: updatedTags };
                      });
                    }}
                    className={`px-3 py-1 rounded-full text-sm ${
                      isSelected
                        ? "bg-blue-500 text-white"
                        : "bg-gray-600 text-gray-300"
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          selectedItem?.tags &&
          selectedItem.tags.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-400 mb-2">{t("Tags")}:</p>
              <div className="flex flex-wrap gap-2">
                {selectedItem.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm"
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>
          )
        )}
        {editedItem?.images?.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
            {editedItem.images.map((image, index) => (
              <div key={index} className="relative">
                <Image
                  src={image.photo}
                  alt={`Imagem ${index + 1}`}
                  className="rounded cursor-pointer transition-transform transform hover:scale-105"
                  width={500}
                  height={800}
                  onClick={() => setSelectedImage(image.photo)}
                />
                {isEditing && (
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1"
                    onClick={() => handleDeleteImage(index)}
                  >
                    <X />
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : null}
        {isEditing && (
          <div className="mt-4 flex items-center justify-center">
            <Label className="cursor-pointer bg-primary text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-blue-600 transition-all">
              {t("Escolher Imagem")}
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </Label>
          </div>
        )}
      </DialogContent>
      <Dialog
        open={!!selectedImage}
        onOpenChange={() => setSelectedImage(null)}
      >
        <DialogContent className="w-auto max-w-5xl bg-transparent shadow-none flex justify-center items-center">
          <Button
            variant="destructive"
            className="absolute top-2 right-2"
            onClick={() => setSelectedImage(null)}
          >
            <X />
          </Button>
          {selectedImage && (
            <Image
              src={selectedImage}
              alt={t("Imagem selecionada")}
              className="rounded-lg max-w-full max-h-screen"
              width={1200}
              height={1600}
            />
          )}
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
