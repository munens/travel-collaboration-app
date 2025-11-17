export interface UserSession {
	id: string;
	userId: string;
	sessionId: string;
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
}

export interface UserSessionWithDetails extends UserSession {
	user?: {
		id: string;
		name: string;
		email: string;
	};
	session?: {
		id: string;
		name: string;
		center_latitude: string;
		center_longitude: string;
	};
}

