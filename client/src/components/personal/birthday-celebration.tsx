import { useEffect, useState } from "react";
import { Confetti } from "@/components/confetti";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Cake, Gift, PartyPopper } from "lucide-react";
import { format, isSameDay, differenceInDays } from "date-fns";

interface BirthdayCelebrationProps {
  birthday?: string | null;
  userName?: string;
  accountCreatedAt?: string;
}

export function BirthdayCelebration({ birthday, userName, accountCreatedAt }: BirthdayCelebrationProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [celebrationShown, setCelebrationShown] = useState(false);

  const today = new Date();
  const birthdayDate = birthday ? new Date(birthday) : null;
  const accountDate = accountCreatedAt ? new Date(accountCreatedAt) : null;

  const isBirthday = birthdayDate && isSameDay(
    new Date(today.getFullYear(), birthdayDate.getMonth(), birthdayDate.getDate()),
    today
  );

  const isAnniversary = accountDate && isSameDay(
    new Date(today.getFullYear(), accountDate.getMonth(), accountDate.getDate()),
    today
  ) && differenceInDays(today, accountDate) >= 365;

  const anniversaryYears = accountDate
    ? Math.floor(differenceInDays(today, accountDate) / 365)
    : 0;

  useEffect(() => {
    const hasShownToday = localStorage.getItem("celebration-shown-date");
    const todayStr = format(today, "yyyy-MM-dd");

    if ((isBirthday || isAnniversary) && hasShownToday !== todayStr && !celebrationShown) {
      setShowConfetti(true);
      setCelebrationShown(true);
      localStorage.setItem("celebration-shown-date", todayStr);
    }
  }, [isBirthday, isAnniversary, celebrationShown, today]);

  if (!isBirthday && !isAnniversary) {
    return null;
  }

  return (
    <>
      <Confetti show={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      {isBirthday && (
        <Card className="border-primary bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Cake className="w-6 h-6 text-primary animate-bounce" />
              <CardTitle>Happy Birthday{userName ? `, ${userName}` : ""}! 🎉</CardTitle>
            </div>
            <CardDescription>
              Wishing you a fantastic year ahead filled with financial success and happiness!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">
              On your special day, take a moment to celebrate your achievements and set new
              financial goals for the year ahead. You're doing amazing! 🎂
            </p>
            <div className="flex gap-2">
              <Button variant="default" size="sm" asChild data-testid="button-birthday-goals">
                <a href="/goals">
                  <Gift className="w-4 h-4 mr-2" />
                  Set a Birthday Goal
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isAnniversary && (
        <Card className="border-primary bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <PartyPopper className="w-6 h-6 text-primary animate-bounce" />
              <CardTitle>
                {anniversaryYears} Year{anniversaryYears > 1 ? "s" : ""} with SaverFlow! 🎊
              </CardTitle>
            </div>
            <CardDescription>
              Celebrating your SaverFlow anniversary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">
              Congratulations on {anniversaryYears} year{anniversaryYears > 1 ? "s" : ""} of
              taking control of your finances! Look how far you've come! 🚀
            </p>
            <div className="flex gap-2">
              <Button variant="default" size="sm" asChild data-testid="button-anniversary-insights">
                <a href="/dashboard/insights">
                  <Calendar className="w-4 h-4 mr-2" />
                  View Your Journey
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
