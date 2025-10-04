"use client";

import React, { useState } from "react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { AddTagDialog } from "./dialogCreateTag";
import { useTranslation } from "react-i18next";

interface props {
  fetchItems: () => void;
}

export default function Header({ fetchItems }: props) {
  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);
  const { t } = useTranslation();

  const handleDownload = async () => {
    try {
      const response = await fetch("/api/download");

      if (!response.ok) return toast.error(t("Erro ao baixar o arquivo"));

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Cátalogo.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      toast.error(t("Erro ao baixar o Banco de dados."));
    }
  };

  const handleUpload = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";

    input.onchange = async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) toast.error(t("Erro ao enviar o arquivo"));

        toast.success(t("JSON enviado com sucesso!"));
      } catch {
        toast.error(t("Erro ao enviar o JSON"));
      }
    };

    input.click();
  };

  return (
    <header className="bg-primary text-foreground p-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Meu Catálogo")}</h1>
        <AddTagDialog
          fetchItems={fetchItems}
          isOpen={isTagDialogOpen}
          setIsOpen={setIsTagDialogOpen}
        />
        <div className="flex gap-4">
          <Button
            onClick={handleDownload}
            className="bg-white text-black px-4 py-2 shadow-md hover:bg-gray-200"
          >
            {t("Baixar JSON")}
          </Button>
          <Button
            onClick={handleUpload}
            className="bg-green-500 text-white px-4 py-2 shadow-md hover:bg-green-600"
          >
            {t("Enviar JSON")}
          </Button>
          <Button
            onClick={() => setIsTagDialogOpen(true)}
            className="bg-blue-500 text-white px-4 py-2 shadow-md hover:bg-blue-600"
          >
            {t("Adicionar Tags")}
          </Button>
        </div>
      </div>
    </header>
  );
}
