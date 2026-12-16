import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BUGS, onSquash } from "../bugs";
import Alert from "./Alert";
import BugIcon from "../assets/icons/apps/bugs.png";
import TrophyIcon from "../assets/icons/trophy.png";

// "Bug 2/5 squashed", and the Hall of Fame invite once all are found
const BugToast = ({ onEmail }) => {
  const { t } = useTranslation();
  const [toast, setToast] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(
    () =>
      onSquash(({ count }) => {
        setToast(count);
        if (count === BUGS.length) setTimeout(() => setDone(true), 1200);
      }),
    [],
  );
  useEffect(() => {
    if (toast == null) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  const close = () => setDone(false);
  return (
    <>
      {toast != null && (
        <div
          role="status"
          className="fixed left-1/2 top-12 z-[1100] flex -translate-x-1/2 items-center gap-2 animate-[app-open_0.2s_ease-out] rounded-full bg-[#2a2c33]/95 px-4 py-2 text-[13px] font-medium text-white shadow-xl backdrop-blur-xl"
        >
          <img src={BugIcon} alt="" className="size-5" />
          {t("desktop.bugs.squashed", { n: toast, total: BUGS.length })}
        </div>
      )}
      {done && (
        <Alert
          icon={TrophyIcon}
          title={t("desktop.bugs.doneTitle")}
          body={t("desktop.bugs.doneBody")}
          buttons={[
            { label: t("desktop.bugs.close"), act: close },
            {
              label: t("desktop.bugs.email"),
              primary: true,
              act: () => {
                close();
                onEmail(); // the site's Mail window, prefilled
              },
            },
          ]}
          onClose={close}
        />
      )}
    </>
  );
};

export default BugToast;
