import { useEffect, useRef } from "react";
import type { Lesson as LessonText } from "@/game/rooms";
import { Share } from "./share";

/** What a room taught, and the way on. Focus lands here, so nobody has to hunt for it. */
export function Lesson({
  lesson,
  onNext,
  brag,
  share,
}: {
  lesson: LessonText;
  onNext: (() => void) | null;
  brag: string;
  share: string;
}) {
  const section = useRef<HTMLElement>(null);
  const met = useRef(false);
  useEffect(() => {
    // Once: coming Back to the page mustn't take the focus again.
    if (!met.current) section.current?.focus({ preventScroll: true });
    met.current = true;
  }, []);

  return (
    <section ref={section} className="lesson" tabIndex={-1}>
      <h2>{lesson.title}</h2>
      <p>{lesson.text}</p>
      <div className="actions">
        {onNext ? (
          <button type="button" className="button" onClick={onNext}>
            Next room
          </button>
        ) : (
          <a className="button" href="#work">
            See the real systems
          </a>
        )}
        <Share text={brag} name={share} />
        <a href={`/work/${lesson.study}`}>See this in my real work</a>
      </div>
    </section>
  );
}
