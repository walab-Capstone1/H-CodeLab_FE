export interface SystemNotice {
	id: number;
	title: string;
	content: string;
	priority: number;
	active: boolean;
	isNew?: boolean;
	createdByName?: string | null;
	createdAt: string;
	updatedAt?: string | null;
}

export interface SystemNoticeFormData {
	title: string;
	content: string;
	priority: number;
	active: boolean;
}

export type NoticeStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export interface NoticeFormErrors {
	title?: string;
	content?: string;
}

export interface FeedbackMessage {
	type: "success" | "error";
	text: string;
}
