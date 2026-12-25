import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "@react-vant/icons";
import { useStore } from "../../../store";
import { useTitle } from "../../../hooks";
import ui from "../../../components/common/ui.module.css";
import type { Plant } from "../../../store/types";
import PlantForm from "../PlantForm";
import { DEFAULT_CARE_TIPS, type PlantFormData } from "../plantFormShared";

const AddPlant: React.FC = () => {
  const navigate = useNavigate();
  const { addPlant } = useStore();

  useTitle();

  const [formData, setFormData] = useState<PlantFormData>({
    name: "",
    species: "",
    location: "",
    wateringFrequency: 7,
    description: "",
    image: "",
    careLevel: "easy",
    lightNeeds: "medium",
    waterNeeds: "medium",
    temperatureMin: 15,
    temperatureMax: 30,
    humidity: 60,
    careTips: [...DEFAULT_CARE_TIPS],
    status: "healthy",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleFieldChange = (
    field: keyof PlantFormData,
    value: string | number | string[]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCareTipChange = (index: number, value: string) => {
    setFormData((prev) => {
      const careTips = [...prev.careTips];
      careTips[index] = value;
      return { ...prev, careTips };
    });
  };

  const addCareTip = () => {
    setFormData((prev) => ({
      ...prev,
      careTips: [...prev.careTips, ""],
    }));
  };

  const removeCareTip = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      careTips: prev.careTips.filter((_, tipIndex) => tipIndex !== index),
    }));
  };

  const handleImageUpload = (files: FileList | File[]) => {
    const file = files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setFormData((prev) => ({
        ...prev,
        image: base64,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      alert("请输入植物名称");
      return;
    }

    if (!formData.species.trim()) {
      alert("请输入植物种类");
      return;
    }

    if (!formData.location) {
      alert("请选择植物位置");
      return;
    }

    setSubmitting(true);
    try {
      const newPlant: Plant = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        species: formData.species.trim(),
        location: formData.location,
        wateringFrequency: formData.wateringFrequency,
        description: formData.description.trim(),
        image:
          formData.image ||
          "https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=300&h=300&fit=crop",
        health: "good",
        lastWatered: new Date().toISOString(),
        nextWatering: new Date(
          Date.now() + (formData.wateringFrequency || 7) * 24 * 60 * 60 * 1000
        ).toISOString(),
        notes: formData.description,
        careLevel: formData.careLevel,
        lightNeeds: formData.lightNeeds,
        waterNeeds: formData.waterNeeds,
        temperature: {
          min: formData.temperatureMin,
          max: formData.temperatureMax,
        },
        humidity: formData.humidity,
        careTips: formData.careTips.filter((tip) => tip.trim()),
        status: formData.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await addPlant(newPlant);
      alert("植物添加成功！");
      navigate("/plant/list");
    } catch (error) {
      console.error("添加植物失败:", error);
      alert("添加植物失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={ui.page}>
      <div className={ui.pageHead}>
        <div className={ui.pageHeadCopy}>
          <button
            type="button"
            className={ui.backLink}
            onClick={() => navigate(-1)}
          >
            <ArrowLeft />
            返回
          </button>
          <h1 className={ui.title}>添加植物</h1>
          <p className={ui.subtitle}>
            为新伙伴建立一份档案，记录它的位置、浇水和光照习惯。
          </p>
        </div>
      </div>

      <PlantForm
        formData={formData}
        onFieldChange={handleFieldChange}
        onCareTipChange={handleCareTipChange}
        onAddCareTip={addCareTip}
        onRemoveCareTip={removeCareTip}
        onImageUpload={handleImageUpload}
        onRemoveImage={() => handleFieldChange("image", "")}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
        submitLabel="添加植物"
        submitting={submitting}
      />
    </div>
  );
};

export default AddPlant;
