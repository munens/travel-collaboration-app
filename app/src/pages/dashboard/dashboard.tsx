import React from "react";
import { useParams } from "react-router-dom";
import { useGetQuery } from "../../hooks/queries";
import { Session } from "@travel-collaboration-app/common/model";
import MapDashboard from "./map-dashboard";

const Dashboard = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { data: sessionData } = useGetQuery<Session>(
    `session/${sessionId}`,
    ["get-session"],
    {
      enabled: Boolean(sessionId),
    },
  );

  if (!sessionData) {
    return null;
  }

  return <MapDashboard session={sessionData.data} />;
};

export default Dashboard;
