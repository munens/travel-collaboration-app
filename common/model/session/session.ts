export interface Session {
	id: string;
	name: string | null;
	center_latitude: number;
	center_longitude: number;
	bbox_min_latitude: number;
	bbox_max_latitude: number;
	bbox_min_longitude: number;
	bbox_max_longitude: number;
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
}