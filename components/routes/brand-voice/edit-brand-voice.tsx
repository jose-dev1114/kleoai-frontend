import React from "react";
import { Controller, useForm } from "react-hook-form";
import MultiChipInput from "@/components/MultiChipInput/MultiChipInput";

import EmojiSelector from "@/components/emoji-selector/emoji-selector";
import ColorPicker from "@/components/color-picker/color-picker";
import styles from "./styles/edit-brand-voice.module.scss";
import Button from "@/components/button/button";
import InputField from "@/components/input-field/input-field";
import TextArea from "@/components/textarea/textarea";
import { BrandVoice } from "./types";
import { useModalStore } from "../../../store";

const EditBrandVoiceModal = ({
  data,
  buttonType,
  onUpdateBrandVoice,
  onCreateBrandVoice,
}: {
  data: BrandVoice;
  buttonType: "edit" | "generated";
  onCreateBrandVoice: (data: BrandVoice) => void;
  onUpdateBrandVoice: (data: BrandVoice) => void;
}) => {
  const { setShowModal } = useModalStore((state) => state);
  const {
    handleSubmit,
    control,
    watch,
    formState: { errors, isValid },
  } = useForm({
    defaultValues: data,
    values: data,
    mode: "onBlur",
  });

  const onSubmit = (data: BrandVoice) => {
    if (buttonType === "edit") {
      onUpdateBrandVoice(data);
    } else {
      onCreateBrandVoice(data);
    }
  };

  const dynamicFields = [
    { id: "tone", label: "Tone", placeholder: "Add tone", maxChips: 3 },
    {
      id: "emotion",
      label: "Emotion",
      placeholder: "Add emotion",
      maxChips: 3,
    },
    {
      id: "character",
      label: "Character",
      placeholder: "Add character",
      maxChips: 3,
    },
    { id: "syntax", label: "Syntax", placeholder: "Add syntax", maxChips: 3 },
    {
      id: "language",
      label: "Language",
      placeholder: "Add language",
      maxChips: 1,
    },
  ];

  return (
    <div className={styles.modalContainer}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <h2 className={styles.title}>Edit Brand Voice</h2>

        <div className={styles.inputGroup}>
          <label htmlFor="voiceName" className={styles.inputLabel}>
            Voice Name
          </label>
          <div className={styles.inputWrapper}>
            <Controller
              name="voiceName"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <InputField
                  id="voiceName"
                  type="text"
                  value={field.value}
                  onChange={field.onChange}
                  className={`${styles.inputField} ${
                    errors.voiceName ? styles.inputFieldError : ""
                  }`}
                  placeholder="Enter voice name"
                  aria-invalid={errors.voiceName ? "true" : "false"}
                  aria-describedby={
                    errors.voiceName ? "voiceName-error" : undefined
                  }
                />
              )}
            />

            <Controller
              name="emoji"
              control={control}
              render={({ field }) => (
                <EmojiSelector
                  initialEmoji={field.value}
                  onSelect={(emoji: string) => {
                    field.onChange(emoji);
                  }}
                />
              )}
            />

            <div>
              <Controller
                name="color"
                control={control}
                render={({ field }) => (
                  <ColorPicker
                    selectedColor={field.value}
                    onColorSelect={(color: string) => {
                      field.onChange(color);
                    }}
                  />
                )}
              />
            </div>
          </div>
          {errors.voiceName && (
            <span
              id="voiceName-error"
              role="alert"
              className={styles.errorMessage}
            >
              {errors.voiceName.message}
            </span>
          )}
        </div>

        <div className={styles.contentContainer}>
          <div className={styles.sectionHeader}>Modify your brand voice</div>

          <div className={styles.textareaGroup}>
            <label htmlFor="purpose" className={styles.textareaLabel}>
              Purpose
            </label>
            <div className={styles.textareaWrapper}>
              <Controller
                name="purpose"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextArea
                    id="purpose"
                    {...field}
                    className={` ${styles.textareaField}  ${
                      errors.purpose ? styles.textareaFieldError : ""
                    }`}
                    maxLength={400}
                    placeholder="Describe the purpose"
                    aria-invalid={errors.purpose ? "true" : "false"}
                    aria-describedby={
                      errors.purpose ? "purpose-error" : undefined
                    }
                  />
                )}
              />
            </div>
          </div>

          <div className={styles.textareaGroup}>
            <label htmlFor="audience" className={styles.textareaLabel}>
              Audience
            </label>
            <div className={styles.textareaWrapper}>
              <Controller
                name="audience"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextArea
                    id="audience"
                    {...field}
                    className={` ${styles.textareaField}  ${
                      errors.audience ? styles.textareaFieldError : ""
                    }`}
                    maxLength={400}
                    placeholder="Describe the audience"
                    aria-invalid={errors.audience ? "true" : "false"}
                    aria-describedby={
                      errors.audience ? "audience-error" : undefined
                    }
                  />
                )}
              />
            </div>
            {errors.audience && (
              <span
                id="audience-error"
                role="alert"
                className={styles.errorMessage}
              >
                {errors.audience.message}
              </span>
            )}
          </div>

          {dynamicFields.map((field) => (
            <div key={field.id} className={styles.fieldGroup}>
              <label htmlFor={field.id} className={styles.fieldLabel}>
                {field.label}
              </label>
              <div className={styles.chipInputWrapper}>
                <Controller
                  name={field.id as any}
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error, isTouched },
                  }) => (
                    <MultiChipInput
                      name={field.id}
                      placeholder={
                        (watch(field.id as keyof BrandVoice) as string[])
                          .length === field.maxChips
                          ? ""
                          : field.placeholder ||
                            `Add a ${field.label.toLowerCase()}`
                      }
                      styles={{
                        container: {
                          border:
                            value.length === 0
                              ? "1px solid red"
                              : "1px solid #e5e7eb",
                        },
                        input: {
                          cursor:
                            value.length === field.maxChips
                              ? "not-allowed"
                              : "text",
                        },
                      }}
                      suggestions={[]}
                      value={value as string[]}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={error?.message}
                      maxChips={field.maxChips}
                      chipLabelExtractor={(chip) => chip}
                    />
                  )}
                />
              </div>
            </div>
          ))}
        </div>

        <div className={styles.actionButtons}>
          <Button
            variant="none"
            type="button"
            className={styles.cancelButton}
            onClick={() => {
              setShowModal("showCreateBrandVoiceModal", false);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="purple"
            type="submit"
            className={
              !isValid ? styles.createButtonDisabled : styles.createButton
            }
            disabled={!isValid}
          >
            {buttonType === "generated"
              ? "Create Brand Voice"
              : "Update Brand Voice"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditBrandVoiceModal;
