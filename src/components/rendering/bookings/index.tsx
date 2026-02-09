import React, { useEffect, useState } from "react";
import styles from "./bookings.module.scss";
import { CloseIcon, MapIcon } from "@assets/images/svg";
import { Button, Loader, Typography } from "@components/module";
import { useSession } from "next-auth/react";
import { ScheduledEventsResponse } from "@pages/api/calendly/types";
import logger from "@utils/logger";
import { useDeviceWidth } from "@utils/useCustomHooks";
import Link from "next/link";

const Bookings = ({handleDashboardClick, isShowing}) => {
  const { data: session, status } = useSession();
  const userSession = session?.user;
  const [events, setEvents] = useState<ScheduledEventsResponse | null>(null);
  const [loadingEvents, setLoadingEvents] = useState<boolean>(true);
  const [isDesktop] = useDeviceWidth();
  const [isSectionClicked, setIsSectionClicked] = useState(false);
  const [showSecondLevel, setShowSecondLevel] = useState(false);
  const [showBookingSection, setShowBookingSection] = useState(true);

  //console.log("events: ", events);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return date.toLocaleDateString("en-US", options);
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${hours}.${minutes < 10 ? "0" : ""}${minutes}`;
  };

  useEffect(() => {
    const fetchScheduledEvents = async () => {
      if (!userSession?.email) return;

      try {
        const response = await fetch(`/api/calendly/scheduled-events?email=${userSession.email}`);
        const data: ScheduledEventsResponse = await response.json();
        setEvents(data);

        //console.log("events: ", events)
      } catch (error) {
        logger.error("Error fetching scheduled events:", error);
      } finally {
        setLoadingEvents(false);
      }
    };

    if (userSession?.email) {
      fetchScheduledEvents();
    }
  }, [userSession]);

  if (status === "loading" || loadingEvents) {
    return <Loader />;
  }

  
  return (
    <div className={`${styles.accountBookingContainer}`}>
      <div className={`${styles.bookingContainer} ${showBookingSection ? styles.bookingSectionShowing : ""} ${(isShowing && !showSecondLevel) ? styles.isShowing : ""}`}>
        <button className={styles.backButton} onClick={() => handleDashboardClick("", false)}><span>Back to Dashboard</span></button>
        
        <Typography align="left" variant="h2" className={styles.bookingTitle}>
          Bookings
        </Typography>

        <div className={styles.bookingHistoryListing}>
          {(!events || !events.collection || events.collection.length === 0) ? (
            <div className={styles.noBookingHistory}>
              <p>You don’t have upcoming visits. </p>

              <Button
                className={styles.baaButton}
                title="Book an Appointment"
                isLink={true}
                link={"/book-an-appointment"}
                type="transparent"
                color="black_dark"
              />
            </div>
          ) : (
            events.collection.map((event, index) => (
              <div key={index} className={styles.bookingHistory}>
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHjjjGJPhWqhzpc-JTo0IqTGXgufi8LqZOng&s"
                  alt=""
                  className={styles.bookingHistoryImage}
                />
                <div className={styles.bookingHistoryDetails}>
                  <h3 className={styles.experienceTitle}>Product Repair</h3>

                  <div className={styles.details}>
                    <p className={styles.date}>Date: {formatDate(event.created_at)}</p>
                    <p className={styles.time}>Time: {formatTime(event.start_time)}</p>
                    <p className={styles.brand}>Brand: Rolex</p>
                    <p className={styles.location}>Location: {event.name}</p>
                  </div>

                  <Button
                    className={styles.getDirectionButton}
                    title="Get Directions"
                    isLink={true}
                    link=""
                    type="plain"
                    color="black_dark"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Bookings;
