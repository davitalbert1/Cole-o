import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { FormData, Tag } from "@/lib/types";
import { toast } from "sonner";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { DialogCreate } from "@/lib/utils";

interface Props {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  formData: FormData;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSave: () => void;
  previewImages: string[];
}

export function AddItemDialog({
  isOpen,
  setIsOpen,
  formData,
  handleChange,
  handleImageChange,
  handleSave,
  previewImages,
}: Props) {
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [nameTags, setNameTags] = useState<Tag[]>([]);
  const { t } = useTranslation();

  useEffect(() => {
    async function fetchTags() {
      try {
        const response = await fetch("/api/Tag");

        if (!response.ok) toast.error(t("Erro ao buscar as tags."));

        const data = await response.json();
        if (Array.isArray(data)) setAvailableTags(data);
      } catch {
        toast.error(t("Erro ao buscar tags"));
      }
    }

    fetchTags();
  }, [t]);

  const addTag = (tagName: string) => {
    if (!nameTags.some((tag) => tag.name === tagName)) {
      const updatedTags = [...nameTags, { name: tagName }];
      setNameTags(updatedTags);

      handleChange({
        target: {
          name: "tags",
          value: updatedTags.map((tag) => tag.name).join(","),
        },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const removeNameTag = (tagName: string) => {
    const updatedTags = nameTags.filter((tag) => tag.name !== tagName);
    setNameTags(updatedTags);

    handleChange({
      target: {
        name: "tags",
        value: updatedTags.map((tag) => tag.name).join(","),
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className={DialogCreate.body}>
        <DialogHeader>
          <DialogTitle>{t("Adicionar Novo Item")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            type="text"
            name="name"
            placeholder={t("Nome")}
            value={formData.name}
            onChange={handleChange}
          />
          <Textarea
            name="description"
            placeholder={t("Descrição")}
            value={formData.description}
            onChange={handleChange}
          />
          <Input
            type="text"
            name="date"
            placeholder={t("Ano")}
            value={formData.date}
            onChange={handleChange}
          />
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">
              {t("Tags disponíveis")}:
            </p>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <Button
                  key={tag.name}
                  onClick={() => addTag(tag.name)}
                  type="button"
                >
                  {tag.name}
                </Button>
              ))}
            </div>
          </div>
          {nameTags.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">
                {t("Tags adicionadas")}:
              </p>
              <div className="flex flex-wrap gap-2">
                {nameTags.map((tag) => (
                  <div
                    key={tag.name}
                    className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-full"
                  >
                    <span>{tag.name}</span>
                    <button
                      onClick={() => removeNameTag(tag.name)}
                      className={DialogCreate.button}
                      type="button"
                    >
                      <X size={16} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 flex items-center justify-center">
            <label className="cursor-pointer bg-primary text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-primary/80 transition-all">
              {t("Escolher Imagem")}
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                multiple
                className="hidden"
              />
            </label>
          </div>
          {previewImages.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {previewImages.map((image, index) => (
                <Image
                  width={500}
                  height={500}
                  key={index}
                  src={image}
                  alt={`${index + 1}`}
                  className="w-24 h-24 object-cover rounded-lg shadow-md"
                />
              ))}
            </div>
          )}
        </div>

        <DialogFooter className={DialogCreate.footer}>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            {t("Cancelar")}
          </Button>
          <Button onClick={handleSave}>{t("Salvar")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
