import {
  Activity,
  AlignLeft,
  ArrowLeftRight,
  Braces,
  Calculator,
  Calendar,
  CaseSensitive,
  FileDown,
  FileImage,
  FileOutput,
  FileText,
  Files,
  Image as ImageIcon,
  ImageDown,
  ImageUp,
  KeyRound,
  Minimize2,
  Percent,
  QrCode,
  RotateCw,
  Scaling,
  Scissors,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import { CategoryIconName } from "@/data/categories";
import { ToolIconName } from "@/data/tools";

export function ToolIcon({
  name,
  className = "size-4",
}: {
  name: ToolIconName;
  className?: string;
}) {
  switch (name) {
    case "Files":
      return <Files className={className} aria-hidden="true" />;
    case "Scissors":
      return <Scissors className={className} aria-hidden="true" />;
    case "FileImage":
      return <FileImage className={className} aria-hidden="true" />;
    case "RotateCw":
      return <RotateCw className={className} aria-hidden="true" />;
    case "FileOutput":
      return <FileOutput className={className} aria-hidden="true" />;
    case "FileDown":
      return <FileDown className={className} aria-hidden="true" />;
    case "Minimize2":
      return <Minimize2 className={className} aria-hidden="true" />;
    case "Scaling":
      return <Scaling className={className} aria-hidden="true" />;
    case "ImageDown":
      return <ImageDown className={className} aria-hidden="true" />;
    case "ImageUp":
      return <ImageUp className={className} aria-hidden="true" />;
    case "Sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "Calendar":
      return <Calendar className={className} aria-hidden="true" />;
    case "Percent":
      return <Percent className={className} aria-hidden="true" />;
    case "Activity":
      return <Activity className={className} aria-hidden="true" />;
    case "Tag":
      return <Tag className={className} aria-hidden="true" />;
    case "ArrowLeftRight":
      return <ArrowLeftRight className={className} aria-hidden="true" />;
    case "QrCode":
      return <QrCode className={className} aria-hidden="true" />;
    case "KeyRound":
      return <KeyRound className={className} aria-hidden="true" />;
    case "AlignLeft":
      return <AlignLeft className={className} aria-hidden="true" />;
    case "Braces":
      return <Braces className={className} aria-hidden="true" />;
    case "CaseSensitive":
      return <CaseSensitive className={className} aria-hidden="true" />;
  }
}

export function CategoryIcon({
  name,
  className = "size-5",
}: {
  name: CategoryIconName;
  className?: string;
}) {
  switch (name) {
    case "FileText":
      return <FileText className={className} aria-hidden="true" />;
    case "Image":
      return <ImageIcon className={className} aria-hidden="true" />;
    case "Calculator":
      return <Calculator className={className} aria-hidden="true" />;
    case "Wrench":
      return <Wrench className={className} aria-hidden="true" />;
  }
}
