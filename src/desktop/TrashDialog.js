import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Alert from "./Alert";

// the CV has its own lines; every other desktop item gets the generic ones
const TrashDialog = ({ item, onClose }) => {
  const { t } = useTranslation();
  const [denied, setDenied] = useState(false);
  const k = item.id === "cv" ? "desktop.trashCv" : "desktop.trashAny";
  const say = (key) => t(`${k}.${key}`, { name: item.label });
  return denied ? (
    <Alert
      key="denied"
      icon={item.icon}
      emoji={item.emoji}
      title={t("desktop.trashCv.deniedTitle")}
      body={
        item.id === "cv"
          ? say("deniedBody")
          : t(`desktop.trashAny.denied.${item.id}`) // one line per item
      }
      buttons={[{ label: "OK", act: onClose, primary: true }]}
      onClose={onClose}
    />
  ) : (
    <Alert
      icon={item.icon}
      emoji={item.emoji}
      title={say("title")}
      body={say("body")}
      buttons={[
        { label: say("delete"), act: () => setDenied(true) },
        { label: say("keep"), act: onClose, primary: true },
      ]}
      onClose={onClose}
    />
  );
};

export default TrashDialog;
