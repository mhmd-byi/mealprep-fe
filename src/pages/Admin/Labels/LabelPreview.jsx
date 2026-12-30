import { useLayoutEffect, useMemo, useRef } from "react";
import { fitLabelText, labelCss, labelHtml, mergeDesign } from "../../../labelDesign";

export const LabelStyles = ({ design, scope }) => <style>{labelCss(design, `.${scope}`)}</style>;

export const previewScale = (design, targetMm = 90) => Math.min(2, targetMm / (mergeDesign(design).widthMm || 60));

export const LabelPreview = ({ label, design, scope, scale = 1.5 }) => {
  const ref = useRef(null);
  const d = useMemo(() => mergeDesign(design), [design]);
  const html = useMemo(() => labelHtml(label, d), [label, d]);

  useLayoutEffect(() => {
    fitLabelText(ref.current);
  }, [html, d]);

  return (
    <div
      className={`${scope} overflow-hidden bg-white rounded-md ring-1 ring-gray-300 shadow-sm`}
      style={{ width: `${d.widthMm * scale}mm`, height: `${d.heightMm * scale}mm` }}
    >
      <div
        ref={ref}
        style={{ width: `${d.widthMm}mm`, height: `${d.heightMm}mm`, transform: `scale(${scale})`, transformOrigin: "top left" }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
};
