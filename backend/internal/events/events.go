package events

const (
	WorkoutFinished = "workout.session.finished"
)

type WorkoutFinishedPayload struct {
	UserID    string  `json:"user_id"`
	SessionID string  `json:"session_id"`
	Volume    float64 `json:"volume"`
	Sets      int     `json:"sets"`
}
