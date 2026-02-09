import { useState, ChangeEvent } from "react";
import styles from "./inputField.module.scss";
import { ArrowDown } from "@assets/images/svg";
import Image from "next/image";
import CustomSelect from "../customSelect";
interface InputFieldProps {
  name?: string;
  label?: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  errorMessage?: string;
  required?: boolean;
  optionFull?: boolean;
  showLabel?: boolean;
  options?: string[];
  maxLength?: number;
}

export default function InputField({
  name,
  label,
  type,
  value,
  onChange,
  errorMessage,
  required = false,
  options,
  optionFull = false,
  showLabel = false,
  maxLength,
}: InputFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const handleCustomSelectChange = (payload: {
    target: { name: string; value: string };
  }) => {
    onChange(payload as unknown as ChangeEvent<HTMLSelectElement>);
  };

  if (optionFull) {
    const shouldUseCustom =
      name === "title" && Array.isArray(options) && options.length > 0;

    return (
      <div className={`${styles.selectGroupFull} ${styles.selectGroup}`}>
        {showLabel && <label className={styles.dropdownLabel}>{label}</label>}

        <div className={styles.selectWrapper}>
          {shouldUseCustom ? (
            <CustomSelect
              name={name ?? "title"}
              label={label}
              value={value || options![0]}
              options={options!}
              required={required}
              onChange={handleCustomSelectChange}
              showLabel={false}
              fullWidth={true}
            />
          ) : (
            <>
              <select
                value={value || options?.[0]}
                name={name}
                onChange={onChange}
                className={errorMessage ? styles.inputError : ""}
                required={required}
              >
                <option value="" disabled hidden>
                  {required ? `${label} *` : label}
                </option>
                {options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ArrowDown className={styles.customArrow} />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={`${!options ? styles.inputGroup : styles.selectGroup}`}>
        {options ? (
          <>
            <label className={styles.dropdownLabel}>{label}</label>
            <div className={styles.selectWrapper}>
              {name === "title" ? (
                <CustomSelect
                  name={name}
                  label={label}
                  value={value || options[0]}
                  options={options}
                  required={required}
                  onChange={handleCustomSelectChange}
                  showLabel={false}
                  fullWidth={false}
                />
              ) : (
                <>
                  <select
                    value={value || options[0]}
                    name={name}
                    onChange={onChange}
                    className={errorMessage ? styles.inputError : ""}
                    required={required}
                  >
                    <option value="" disabled hidden>
                      {required ? `${label} *` : label}
                    </option>
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ArrowDown className={styles.customArrow} />
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <input
              name={name}
              type={
                type === "password"
                  ? showPassword
                    ? "text"
                    : "password"
                  : type
              }
              value={value}
              onChange={onChange}
              className={`${errorMessage ? styles.inputError : ""} ${
                type === "password" && value ? styles.passwordWithIcon : ""
              }`}
              placeholder=" "
              required={required}
              {...(maxLength ? { maxLength } : {})}
            />
            <label>
              {label}
              {required && "*"}
            </label>
            {type === "password" && value && (
              <button
                type="button"
                className={styles.eyeIcon}
                onClick={() => setShowPassword(!showPassword)}
              >
                <Image
                  src={
                    showPassword
                      ? "/images/png/hidepassword.png"
                      : "/images/png/showpassword.png"
                  }
                  alt={showPassword ? "Hide password" : "Show password"}
                  width={20}
                  height={20}
                />
              </button>
            )}
          </>
        )}
      </div>
      {errorMessage && (
        <span className={styles.errorMessage}>{errorMessage}</span>
      )}
    </div>
  );
}
