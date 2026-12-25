import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "@react-vant/icons";
import { useStore } from "../../../store";
import { useTitle } from "../../../hooks";
import Loading from "../../../components/common/Loading";
import ui from "../../../components/common/ui.module.css";
import PlantForm from "../PlantForm";
import { DEFAULT_CARE_TIPS, type PlantFormData } from "../plantFormShared";

const EditPlant: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { plants, updatePlant, fetchPlants } = useStore();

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
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (plants.length === 0) {
      fetchPlants();
    }
  }, [plants.length, fetchPlants]);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }

    if (plants.length === 0) {
      return;
    }

    const plant = plants.find((item) => item.id === id);
    if (!plant) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setFormData({
      name: plant.name || "",
      species: plant.species || "",
      location: plant.location || "",
      wateringFrequency: plant.wateringFrequency || 7,
      description: plant.description || plant.notes || "",
      image: plant.image || "",
      careLevel: plant.careLevel || "easy",
      lightNeeds: plant.lightNeeds || "medium",
      waterNeeds: plant.waterNeeds || "medium",
      temperatureMin: plant.temperature?.min ?? 15,
      temperatureMax: plant.temperature?.max ?? 30,
      humidity: plant.humidity ?? 60,
      careTips: plant.careTips || [...DEFAULT_CARE_TIPS],
      status: plant.status || "healthy",
    });
    setNotFound(false);
    setLoading(false);
  }, [id, plants]);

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
      handleFieldChange("image", base64);
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      alert("请输入植物名称");
      return false;
    }
    if (!formData.species.trim()) {
      alert("请输入植物种类");
      return false;
    }
    if (!formData.location.trim()) {
      alert("请选择放置位置");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!id || !validateForm()) return;

    setSubmitting(true);
    try {
      const updatedPlant = {
        id,
        name: formData.name.trim(),
        species: formData.species.trim(),
        location: formData.location,
        wateringFrequency: formData.wateringFrequency,
        description: formData.description.trim(),
        notes: formData.description.trim(),
        image:
          formData.image ||
          "https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=300&h=300&fit=crop",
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
        updatedAt: new Date().toISOString(),
      };

      await updatePlant(id, updatedPlant);
      alert("植物信息更新成功！");
      navigate(`/plant/detail/${id}`);
    } catch (error) {
      console.error("更新植物失败:", error);
      alert("更新植物失败，请重试");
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
          <h1 className={ui.title}>编辑植物</h1>
          <p className={ui.subtitle}>
            更新它的档案、养护需求，以及提醒自己的小贴士。
          </p>
        </div>
      </div>

      {loading ? (
        <Loading text="正在读取植物档案..." />
      ) : notFound ? (
        <div className={ui.empty}>
          <h3>没有找到这株植物</h3>
          <p>它可能已经被删除，或者链接里的编号有误。</p>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => navigate("/plant/list")}
          >
            返回植物列表
          </button>
        </div>
      ) : (
        <PlantForm
          formData={formData}
          onFieldChange={handleFieldChange}
          onCareTipChange={handleCareTipChange}
          onAddCareTip={addCareTip}
          onRemoveCareTip={removeCareTip}
          onImageUpload={handleImageUpload}
          onRemoveImage={() => handleFieldChange("image", "")}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/plant/detail/${id}`)}
          submitLabel="保存修改"
          submitting={submitting}
        />
      )}
    </div>
  );
};

export default EditPlant;
