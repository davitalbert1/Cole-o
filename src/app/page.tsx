"use client";

import { useState, useEffect, useCallback } from "react";
import Header from "@/components/header";
import Image from "next/image";
import { ItemDialog } from "@/components/dialogVer";
import { AddItemDialog } from "@/components/dialogCreate";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CirclePlus, CircleMinus } from "lucide-react";
import { Item } from "@/lib/types";
import { useTranslation } from "react-i18next";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [previewImage, setPreviewImages] = useState<string[]>([]);
  const [limit, setLimit] = useState(12);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    date: "",
    images: [] as string[],
    tags: [] as string[],
  });

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar este item?")) return;

    try {
      const response = await fetch(`/api/${id}/Item`, { method: "DELETE" });

      if (!response.ok) return toast.error(t("Erro ao deletar item."));

      toast.success(t("Item deletado com sucesso!"));
      setItems((prevItems) => prevItems.filter((item) => item.id !== id));
    } catch {
      toast.error(t("Erro ao deletar item."));
    }
  };

  const isValidYear = (date: string): boolean => {
    const rangeRegex = /^(-?\d{1,6})-(-?\d{1,6})$/;
    const match = date.match(rangeRegex);
    if (match) {
      const startYear = parseInt(match[1], 10);
      const endYear = parseInt(match[2], 10);
      return (
        startYear >= -1000000 &&
        endYear <= new Date().getFullYear() &&
        startYear <= endYear
      );
    }
    return false;
  };

  const fetchItems = useCallback(
    async (
      search: string = "",
      page: number = 1,
      limitItems: number = limit
    ) => {
      try {
        const queryParts = [];
        if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
        if (page) queryParts.push(`page=${page}`);
        if (limitItems) queryParts.push(`limit=${limitItems}`);
        const query = queryParts.length > 0 ? `?${queryParts.join("&")}` : "";

        const response = await fetch(`/api/Item${query}`);
        const data = await response.json();
        setItems(data.items);
        setPagination(data.pagination);
      } catch {
        toast.error(t("Erro ao buscar itens."));
      } finally {
        setLoading(false);
      }
    },
    [t, limit]
  );

  const goNext = () => {
    if (pagination.page >= pagination.totalPages) return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchItems(searchQuery, nextPage, limit);
  };

  const goPrev = () => {
    if (pagination.page <= 1) return;
    const prevPage = currentPage - 1;
    setCurrentPage(prevPage);
    fetchItems(searchQuery, prevPage, limit);
  };

  const handleSearch = () => {
    fetchItems(searchQuery);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  useEffect(() => {
    fetchItems(searchQuery, currentPage, limit);
  }, [limit]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === "tags") {
      const tagsArray = value.split(",").map((tag) => tag.trim());
      setFormData({ ...formData, [name]: tagsArray });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const imagePromises = files.map((file) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      });

      Promise.all(imagePromises).then((base64Images) => {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, ...base64Images],
        }));
        setPreviewImages((prev) => [...prev, ...base64Images]);
      });
    }
  };

  const handleSave = async () => {
    if (
      !formData.name ||
      !formData.description ||
      !formData.date ||
      formData.images.length === 0
    )
      return toast.info(t("Todos os campos são obrigatórios."));

    if (!isValidYear(formData.date))
      toast.error(t("Ano não está em um formato válido: YYYY ou YYYY-YYYY"));

    const payload = {
      name: formData.name,
      description: formData.description,
      date: formData.date,
      images: formData.images,
      tags: formData.tags,
    };

    try {
      const response = await fetch("/api/Item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) toast.error(t("Erro ao salvar item."));
      toast.success(t("Item salvo com sucesso!"));

      setIsModalOpen(false);
      setFormData({
        name: "",
        description: "",
        date: "",
        images: [],
        tags: [],
      });
      fetchItems();
    } catch {
      toast.error(t("Erro ao salvar o item."));
    }
  };
  return (
    <div className="min-h-screen">
      <Header fetchItems={fetchItems} />
      <main className="max-w-5xl mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            {t("Minha Coleção")}
          </h1>
          <div className="flex mb-6">
            <input
              type="text"
              placeholder={t("Pesquisar itens...")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 p-2 rounded border border-gray-300"
            />
            <Button onClick={handleSearch} className="ml-2">
              {t("Pesquisar")}
            </Button>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <CirclePlus /> {t("Adicionar Item")}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.length > 0 ? (
            items.map((item: Item) => (
              <div
                key={item.id}
                className="bg-card p-4 rounded shadow cursor-pointer hover:shadow-lg transition"
                onClick={() => setSelectedItem(item)}
              >
                <div className="flex flex-row justify-between items-center">
                  <h2 className="text-lg text-gray-100 font-bold">
                    {item.name}
                  </h2>
                  <Button
                    className="mt-5"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleDelete(item.id);
                    }}
                    variant="destructive"
                  >
                    <CircleMinus /> {t("Deletar")}
                  </Button>
                </div>
                <p className="text-gray-200">{item.description}</p>
                <p className="text-sm text-gray-300">
                  {t("Ano")}: {item.date}
                </p>

                {item.images.length > 0 && (
                  <div className="mt-2 flex justify-center bg-gray-500 p-4 rounded">
                    <Image
                      src={item.images[0].photo}
                      alt={`${item.name} - ${t("imagem")}`}
                      className="h-40 w-auto object-contain rounded"
                      width={500}
                      height={500}
                    />
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-600">{t("Nenhum item encontrado.")}</p>
          )}
        </div>
        {!loading && (
          <>
            <div className="flex justify-center mt-6 gap-4">
              <Button disabled={currentPage === 1} onClick={goPrev}>
                {t("Anterior")}
              </Button>
              <div className="flex items-center">
                {t("Página")} {currentPage}
              </div>
              <Button
                disabled={pagination.page >= pagination.totalPages}
                onClick={goNext}
              >
                {t("Próxima")}
              </Button>
            </div>
            <div className="mb-4 flex justify-end">
              <label className="mr-2">{t("Itens por página")}:</label>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="border px-2 py-1 rounded text-black bg-gray-600"
              >
                <option value={6}>6</option>
                <option value={12}>12</option>
                <option value={18}>18</option>
                <option value={24}>24</option>
              </select>
            </div>
          </>
        )}
        <AddItemDialog
          isOpen={isModalOpen}
          setIsOpen={setIsModalOpen}
          formData={formData}
          handleChange={handleChange}
          handleImageChange={handleImageChange}
          handleSave={handleSave}
          previewImages={previewImage}
        />
        {selectedItem && (
          <ItemDialog
            selectedItem={selectedItem}
            setSelectedItem={setSelectedItem}
          />
        )}
      </main>
    </div>
  );
}
