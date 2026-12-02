import styled from "styled-components";

export const PageWrapper = styled.div`
  min-height: calc(100vh - 81px);
  background: #f8fafc;
  font-family: "Pretendard", -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif;
`;

export const Container = styled.main`
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem 2rem 4rem;

  @media (max-width: 768px) {
    padding: 1.25rem 1rem 3rem;
  }
`;

export const BreadcrumbBar = styled.nav`
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
`;

export const BackLink = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background: transparent;
  border: none;
  padding: 0.375rem 0.5rem;
  margin-left: -0.5rem;
  border-radius: 6px;
  color: #475569;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;

  &:hover {
    color: #4f46e5;
    background: #eef2ff;
  }

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: 2px;
  }
`;

export const HeroHeader = styled.section`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  padding: 1.75rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #5b5bd6 100%);
  border-radius: 14px;
  color: white;
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.22);
  margin-bottom: 1.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    padding: 1.35rem 1.25rem;
  }
`;

export const HeroText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
`;

export const HeroTitle = styled.h1`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: white;
`;

export const HeroSubtitle = styled.p`
  margin: 0;
  font-size: 0.925rem;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.5;
`;

export const CreateButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 1.35rem;
  min-height: 44px;
  background: white;
  color: #4f46e5;
  border: none;
  border-radius: 10px;
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;

  &:hover {
    background: #f8fafc;
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
  }

  &:focus-visible {
    outline: 3px solid #ffffff;
    outline-offset: 2px;
  }
`;

export const StatsGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

export const StatCard = styled.div<{ $accent?: string }>`
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.15rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
`;

export const StatIconWrap = styled.div<{ $bg: string; $color: string }>`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: ${(props) => props.$bg};
  color: ${(props) => props.$color};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  flex-shrink: 0;
`;

export const StatBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
`;

export const StatLabel = styled.span`
  font-size: 0.8125rem;
  font-weight: 500;
  color: #64748b;
`;

export const StatValue = styled.span`
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
`;

export const Banner = styled.div<{ $variant: "success" | "error" }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.875rem 1.125rem;
  margin-bottom: 1.25rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  border: 1px solid
    ${(props) => (props.$variant === "success" ? "#a7f3d0" : "#fecaca")};
  background: ${(props) =>
    props.$variant === "success" ? "#ecfdf5" : "#fef2f2"};
  color: ${(props) => (props.$variant === "success" ? "#065f46" : "#991b1b")};
`;

export const BannerText = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

export const BannerAction = styled.button`
  background: transparent;
  border: none;
  color: inherit;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;

  &:hover {
    background: rgba(0, 0, 0, 0.06);
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
`;

export const ToolbarCard = styled.div`
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  margin-bottom: 1.25rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
`;

export const SearchLandmark = styled("search" as unknown as "div")`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const SearchInputGroup = styled.div`
  position: relative;
  flex: 1;
  min-width: 240px;
  max-width: 440px;
  display: flex;
  align-items: center;
`;

export const SearchIcon = styled.span`
  position: absolute;
  left: 0.9rem;
  color: #94a3b8;
  display: flex;
  pointer-events: none;
`;

export const SearchInput = styled.input`
  width: 100%;
  min-height: 44px;
  padding: 0.625rem 2.25rem 0.625rem 2.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font: inherit;
  font-size: max(0.9375rem, 1em);
  color: #0f172a;
  background: #ffffff;
  box-sizing: border-box;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus-visible {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
  }
`;

export const ClearSearchButton = styled.button`
  position: absolute;
  right: 0.5rem;
  background: transparent;
  border: none;
  color: #64748b;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  &:focus-visible {
    outline: 2px solid #667eea;
    outline-offset: 1px;
  }
`;

export const ToolbarRight = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  clip-path: inset(50%);
  overflow: hidden;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  white-space: nowrap;
`;

export const FilterFieldset = styled.fieldset`
  border: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  background: #f1f5f9;
  padding: 0.25rem;
  border-radius: 9px;
`;

export const FilterOption = styled.div`
  position: relative;

  input[type="radio"] {
    position: absolute;
    clip-path: inset(50%);
    overflow: hidden;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    white-space: nowrap;
  }

  label {
    display: inline-flex;
    align-items: center;
    padding: 0.45rem 0.9rem;
    border-radius: 7px;
    font-size: 0.85rem;
    font-weight: 600;
    color: #475569;
    cursor: pointer;
    user-select: none;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  }

  input[type="radio"]:checked + label {
    background: white;
    color: #4f46e5;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
  }

  input[type="radio"]:focus-visible + label {
    outline: 2px solid #667eea;
    outline-offset: 2px;
  }
`;

export const ResultCount = styled.span`
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
`;

export const TableCard = styled.section`
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
  overflow: hidden;
`;

export const TableWrapper = styled.div`
  overflow: auto;
  max-inline-size: 100%;
  container-type: inline-size;

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: -3px;
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  --label-priority: "우선순위";
  --label-status: "노출 상태";
  --label-author: "작성자";
  --label-date: "등록일";
  --label-actions: "관리";

  caption {
    position: absolute;
    clip-path: inset(50%);
    overflow: hidden;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    white-space: nowrap;
  }

  thead {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    background: #f8fafc;
  }

  thead th {
    padding: 0.875rem 1rem;
    text-align: left;
    font-size: 0.8rem;
    font-weight: 700;
    color: #475569;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
  }

  thead th:last-child {
    text-align: right;
  }

  tbody tr {
    transition: background 0.15s ease;
  }

  tbody tr:hover {
    background: #f8fafc;
  }

  tbody tr[data-inactive="true"] {
    background: #fcfcfd;
  }

  tbody th,
  tbody td {
    padding: 1rem;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
    font-size: 0.875rem;
    color: #334155;
    text-align: left;
    font-weight: 400;
  }

  tbody tr:last-child th,
  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody td:last-child {
    text-align: right;
    white-space: nowrap;
  }

  @container (width < 720px) {
    display: block;

    thead {
      display: none;
    }

    tbody {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 0.75rem;
      background: #f8fafc;
    }

    tbody tr {
      display: block;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
    }

    tbody th,
    tbody td {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #f1f5f9;
      text-align: left;
      white-space: normal;
    }

    tbody th {
      display: block;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }

    tbody td[data-col="priority"]::before {
      content: var(--label-priority);
      font-weight: 600;
      color: #64748b;
      font-size: 0.8rem;
    }

    tbody td[data-col="status"]::before {
      content: var(--label-status);
      font-weight: 600;
      color: #64748b;
      font-size: 0.8rem;
    }

    tbody td[data-col="author"]::before {
      content: var(--label-author);
      font-weight: 600;
      color: #64748b;
      font-size: 0.8rem;
    }

    tbody td[data-col="date"]::before {
      content: var(--label-date);
      font-weight: 600;
      color: #64748b;
      font-size: 0.8rem;
    }

    tbody td[data-col="actions"] {
      justify-content: flex-end;
      border-bottom: none;
    }
  }
`;

export const NoticeTitleButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.3rem;
  background: transparent;
  border: none;
  padding: 0;
  text-align: left;
  cursor: pointer;
  width: 100%;
  font: inherit;

  &:hover .notice-title-text {
    color: #4f46e5;
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid #667eea;
    outline-offset: 3px;
    border-radius: 4px;
  }
`;

export const NoticeTitleText = styled.span`
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
  word-break: break-word;
`;

export const NoticeExcerpt = styled.span`
  font-size: 0.8125rem;
  color: #64748b;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
`;

export const PriorityBadge = styled.span<{ $level: "urgent" | "important" | "normal" }>`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  background: ${(props) =>
    props.$level === "urgent"
      ? "#fee2e2"
      : props.$level === "important"
        ? "#fef3c7"
        : "#f1f5f9"};
  color: ${(props) =>
    props.$level === "urgent"
      ? "#b91c1c"
      : props.$level === "important"
        ? "#b45309"
        : "#475569"};
`;

export const StatusBadge = styled.span<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  background: ${(props) => (props.$active ? "#dcfce7" : "#f1f5f9")};
  color: ${(props) => (props.$active ? "#15803d" : "#64748b")};
`;

export const DateBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  font-size: 0.8125rem;
  color: #475569;
  white-space: nowrap;

  small {
    font-size: 0.725rem;
    color: #94a3b8;
  }
`;

export const ActionGroup = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4rem;
  flex-wrap: wrap;
`;

export const RowButton = styled.button<{
	$variant?: "default" | "primary" | "toggle" | "danger";
}>`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.45rem 0.75rem;
  min-height: 34px;
  border-radius: 7px;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;

  border: 1px solid
    ${(props) =>
      props.$variant === "primary"
        ? "#c7d2fe"
        : props.$variant === "danger"
          ? "#fecaca"
          : "#e2e8f0"};
  background: ${(props) =>
    props.$variant === "primary"
      ? "#eef2ff"
      : props.$variant === "danger"
        ? "#fef2f2"
        : "white"};
  color: ${(props) =>
    props.$variant === "primary"
      ? "#4338ca"
      : props.$variant === "danger"
        ? "#dc2626"
        : "#334155"};

  &:hover:not(:disabled) {
    background: ${(props) =>
      props.$variant === "primary"
        ? "#e0e7ff"
        : props.$variant === "danger"
          ? "#fee2e2"
          : "#f8fafc"};
    border-color: ${(props) =>
      props.$variant === "primary"
        ? "#818cf8"
        : props.$variant === "danger"
          ? "#f87171"
          : "#cbd5e1"};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid #667eea;
    outline-offset: 2px;
  }
`;

export const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  color: #64748b;
`;

export const EmptyIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: #eef2ff;
  color: #667eea;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
`;

export const EmptyTitle = styled.h2`
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #1e293b;
`;

export const EmptyDescription = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
`;

export const EmptyActionButton = styled.button`
  margin-top: 0.5rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.65rem 1.2rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #5568d3;
  }

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: 2px;
  }
`;

/* Native <dialog> modals (display scoped to [open], scroll containment on modal & backdrop) */
export const NativeDialog = styled.dialog<{ $maxWidth?: string }>`
  padding: 0;
  border: none;
  border-radius: 16px;
  width: min(92vw, ${(props) => props.$maxWidth || "640px"});
  max-height: 88vh;
  background: white;
  color: #0f172a;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.28);
  font-family: "Pretendard", -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif;
  overflow: hidden;

  &[open] {
    display: flex;
    flex-direction: column;
  }

  &:modal {
    overscroll-behavior: contain;
  }

  &::backdrop {
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(2px);
    overflow: hidden;
    overscroll-behavior: contain;
  }
`;

export const DialogHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;

  h1 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.35;
  }
`;

export const DialogCloseButton = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  &:focus-visible {
    outline: 2px solid #667eea;
    outline-offset: 2px;
  }
`;

export const DialogBody = styled.div`
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
`;

export const DialogFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.65rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-block-end: 1.25rem;
`;

export const FieldLabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const FieldLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: #1e293b;

  .required-mark {
    color: #dc2626;
    margin-inline-start: 0.2rem;
  }
`;

export const CharCounter = styled.span`
  font-size: 0.775rem;
  color: #64748b;
`;

export const TextInput = styled.input<{ $invalid?: boolean }>`
  width: 100%;
  min-height: 46px;
  padding: 0.7rem 0.9rem;
  border: 1.5px solid ${(props) => (props.$invalid ? "#dc2626" : "#94a3b8")};
  border-radius: 8px;
  font: inherit;
  font-size: max(1rem, 1em);
  color: #0f172a;
  background: white;
  box-sizing: border-box;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:focus-visible {
    outline: none;
    border-color: ${(props) => (props.$invalid ? "#dc2626" : "#667eea")};
    box-shadow: 0 0 0 3px
      ${(props) =>
        props.$invalid ? "rgba(220, 38, 38, 0.16)" : "rgba(102, 126, 234, 0.2)"};
  }
`;

export const TextArea = styled.textarea<{ $invalid?: boolean }>`
  width: 100%;
  padding: 0.75rem 0.9rem;
  border: 1.5px solid ${(props) => (props.$invalid ? "#dc2626" : "#94a3b8")};
  border-radius: 8px;
  font: inherit;
  font-size: max(1rem, 1em);
  line-height: 1.6;
  color: #0f172a;
  background: white;
  box-sizing: border-box;
  resize: vertical;
  min-height: 180px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:focus-visible {
    outline: none;
    border-color: ${(props) => (props.$invalid ? "#dc2626" : "#667eea")};
    box-shadow: 0 0 0 3px
      ${(props) =>
        props.$invalid ? "rgba(220, 38, 38, 0.16)" : "rgba(102, 126, 234, 0.2)"};
  }
`;

export const FieldHint = styled.span`
  font-size: 0.8rem;
  color: #64748b;
`;

export const FieldError = styled.span`
  font-size: 0.8125rem;
  font-weight: 500;
  color: #dc2626;
`;

export const PriorityFieldset = styled.fieldset`
  border: none;
  margin: 0 0 1.25rem 0;
  padding: 0;

  legend {
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.5rem;
    padding: 0;
  }
`;

export const PriorityRadioGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

export const PriorityRadioCard = styled.label<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.7rem 0.85rem;
  border: 1.5px solid ${(props) => (props.$selected ? "#667eea" : "#cbd5e1")};
  background: ${(props) => (props.$selected ? "#eef2ff" : "white")};
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${(props) => (props.$selected ? "#3730a3" : "#334155")};
  transition: border-color 0.15s ease, background 0.15s ease;

  input[type="radio"] {
    accent-color: #667eea;
    width: 16px;
    height: 16px;
    margin: 0;
  }

  &:has(input:focus-visible) {
    outline: 3px solid #667eea;
    outline-offset: 2px;
  }
`;

export const CheckboxRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.85rem 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: #667eea;
    cursor: pointer;
    flex-shrink: 0;
  }

  label {
    font-size: 0.9rem;
    font-weight: 600;
    color: #1e293b;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;

    small {
      font-size: 0.78rem;
      font-weight: 400;
      color: #64748b;
    }
  }
`;

export const SecondaryButton = styled.button`
  padding: 0.7rem 1.25rem;
  min-height: 44px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: white;
  color: #334155;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #f1f5f9;
  }

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: 2px;
  }
`;

export const PrimarySubmitButton = styled.button`
  padding: 0.7rem 1.4rem;
  min-height: 44px;
  border-radius: 8px;
  border: none;
  background: #667eea;
  color: white;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover:not(:disabled) {
    background: #5568d3;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 3px solid #4f46e5;
    outline-offset: 2px;
  }
`;

export const DangerSubmitButton = styled.button`
  padding: 0.7rem 1.4rem;
  min-height: 44px;
  border-radius: 8px;
  border: none;
  background: #dc2626;
  color: white;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover:not(:disabled) {
    background: #b91c1c;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 3px solid #dc2626;
    outline-offset: 2px;
  }
`;

export const PreviewMeta = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem 1rem;
  padding-bottom: 1rem;
  margin-bottom: 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.85rem;
  color: #64748b;
`;

export const PreviewContent = styled.div`
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.975rem;
  line-height: 1.75;
  color: #1e293b;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 1.25rem;
  min-height: 160px;
`;

export const DeleteWarningText = styled.p`
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.6;
  color: #334155;

  strong {
    color: #0f172a;
  }
`;
