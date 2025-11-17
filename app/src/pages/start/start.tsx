import React, { useEffect, useState } from "react";
import { Panel, Layout, TextSearch } from "../../components";
import { useGetQuery } from "../../hooks/queries";
import { debounce } from "lodash";
import {
  PlaceSuggestion,
  Session,
} from "@travel-collaboration-app/common/model";
import useQueryMutation from "../../hooks/queries/useQueryMutation";
import { useNavigate } from "react-router-dom";

const Start = () => {
  const [city, setCity] = useState<string>("");
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const navigate = useNavigate();

  const {
    data: placeSuggestionData,
    refetch: fetchPlaces,
    isLoading,
  } = useGetQuery<PlaceSuggestion[]>(
    `places?query=${encodeURIComponent(city)}`,
    ["get-places-autocomplete"],
  );
  const { mutateAsync: createSession, data: sessionData } =
    useQueryMutation<Session>("session", "post");

  const debouncedFetchPlaces = debounce(() => {
    fetchPlaces().catch((err) => console.error(err));
  }, 500);

  const onCitySelect = (selectedCity: PlaceSuggestion) => {
    createSession({ placeId: selectedCity.placeId }).then((res) => {
      console.log(res);
      // navigate()
    });
  };

  useEffect(() => {
    if (city.length > 0) {
      debouncedFetchPlaces();
    }
  }, [city]);

  useEffect(() => {
    if (placeSuggestionData) {
      setPlaceSuggestions(placeSuggestionData.data);
    }
  }, [placeSuggestionData]);

  useEffect(() => {
    console.log(sessionData);
    if (sessionData) {
      navigate(`/map/${sessionData.id}`);
    }
  }, [sessionData]);

  return (
    <Layout>
      <Panel backgroundColor="bg-black-200" className="w-96">
        <span>Select a city of your choice:</span>
        <TextSearch<PlaceSuggestion>
          getResultKey={(city) => city.placeId}
          isLoading={isLoading}
          onSearch={(query) => {
            setCity(query);
          }}
          onSelect={onCitySelect}
          placeholder="e.g. New York"
          renderResult={(city) => (
            <div>
              <div className="font-bold">{city.mainText}</div>
              <div className="text-sm">{city.secondaryText}</div>
            </div>
          )}
          results={placeSuggestions}
          value={city}
        />
      </Panel>
    </Layout>
  );
};

export default Start;
