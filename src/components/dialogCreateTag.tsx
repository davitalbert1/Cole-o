import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import { toast } from "sonner";
import { NameTag, Tag } from "@/lib/types";
import { useTranslation } from "react-i18next";
import { DialogCreate } from "@/lib/utils";

interface Props {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  fetchItems: () => void;
}

export function AddTagDialog({ isOpen, setIsOpen, fetchItems }: Props) {
  const [tagName, setTagName] = useState("");
  const [tagSearch, setTagSearch] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [nameTags, setNameTags] = useState<NameTag[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredTags, setFilteredTags] = useState<Tag[]>([]);
  const { t } = useTranslation();

  useEffect(() => {
    if (tagSearch.trim() === "") {
      setFilteredTags([]);
    } else {
      const filtered = tags.filter((tag) =>
        tag.name.toLowerCase().includes(tagSearch.toLowerCase())
      );
      setFilteredTags(filtered);
    }
  }, [tagSearch, tags]);

  useEffect(() => {
    if (isOpen) fetchTags();
  }, [isOpen]);

  const fetchTags = async () => {
    try {
      const response = await fetch("/api/Tag");
      if (!response.ok) return toast.error(t("Erro ao carregar tags"));

      const data = await response.json();
      setTags(
        data.map((tag: { id: string; name: string }) => ({
          id: tag.id,
          name: tag.name,
        }))
      );
    } catch {
      toast.error(t("Erro ao carregar tags"));
    }
  };

  const addTag = () => {
    const trimmedTag = tagName.trim();
    const alreadyExists =
      nameTags.some(
        (tag) => tag.name.toLowerCase() === trimmedTag.toLowerCase()
      ) ||
      tags.some((tag) => tag.name.toLowerCase() === trimmedTag.toLowerCase());

    if (trimmedTag && !alreadyExists) {
      const newTag: NameTag = { name: trimmedTag };
      setNameTags([...nameTags, newTag]);
      setTagName("");
    } else {
      toast.warning(t("Tag já existe!"));
    }
  };

  const removeNameTag = (name: string) => {
    setNameTags(nameTags.filter((tag) => tag.name !== name));
  };

  const removeTag = async (id: number) => {
    try {
      const response = await fetch(`/api/${id}/deleteTag`, {
        method: "DELETE",
      });

      if (!response.ok) toast.error(t("Erro ao remover a tag."));
      toast.success(t("Tag removida com sucesso!"));

      fetchItems();
      setTags(tags.filter((tag) => tag.id !== id));
    } catch {
      toast.error(t("Erro ao remover a tag."));
    }
  };

  const handleSaveTags = async () => {
    if (nameTags.length === 0)
      return toast.info(t("Nenhuma nova tag para salvar."));

    setLoading(true);
    try {
      await Promise.all(
        nameTags.map(async (tag) => {
          const response = await fetch("/api/Tag", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: tag.name }),
          });

          if (response.status === 409)
            return toast.info(`${t("Tag já existe")}: ${tag.name}`);

          if (!response.ok)
            toast.error(`${t("Erro ao salvar a tag")}: ${tag.name}`);
        })
      );

      toast.success(t("Novas tags salvas com sucesso!"));
      fetchTags();
      setNameTags([]);
    } catch {
      toast.error(t("Erro ao salvar a tag"));
    } finally {
      setLoading(false);
      setIsOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className={DialogCreate.body}>
        <DialogHeader>
          <DialogTitle>{t("Adicionar Tags")}</DialogTitle>
        </DialogHeader>
        <Input
          placeholder={t("Pesquise pelo nome")}
          value={tagSearch}
          onChange={(e) => setTagSearch(e.target.value)}
        />
        {(tagSearch.trim() ? filteredTags : tags).length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-4">
            {(tagSearch.trim() ? filteredTags : tags).map((tag) => (
              <div
                key={tag.id}
                className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-full"
              >
                <span>{tag.name}</span>
                <button
                  onClick={() => removeTag(tag.id!)}
                  className={DialogCreate.button}
                >
                  <X size={16} className="text-white" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>{t("Nenhuma tag encontrada")}</p>
        )}
        {nameTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {nameTags.map((tag) => (
              <div
                key={tag.name}
                className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-full"
              >
                <span>{tag.name}</span>
                <Button variant="link" onClick={() => removeNameTag(tag.name)}>
                  <X size={16} />
                </Button>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder={t("Digite uma tag")}
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTag()}
          />
          <Button onClick={addTag}>{t("Adicionar")}</Button>
        </div>
        <DialogFooter className={DialogCreate.footer}>
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={loading}
          >
            {t("Cancelar")}
          </Button>
          <Button onClick={handleSaveTags} disabled={loading}>
            {loading ? t("Carregando...") : t("Salvar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
