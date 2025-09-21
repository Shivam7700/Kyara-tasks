import cv2
import os
import datetime

# -----------------------------
# Step 1: Setup video source
# -----------------------------
cap = cv2.VideoCapture(0)  # 0 = webcam; replace with "video.mp4" for video file
if not cap.isOpened():
    print("Error: Could not open video source")
    exit()

# -----------------------------
# Step 2: Background subtractor
# -----------------------------
fgbg = cv2.createBackgroundSubtractorMOG2(history=500, varThreshold=50, detectShadows=True)

# -----------------------------
# Step 3: Prepare output folders and video writer
# -----------------------------
# Folder for saving motion frames
if not os.path.exists("motion_frames"):
    os.makedirs("motion_frames")

# Video writer (motion video)
frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
fourcc = cv2.VideoWriter_fourcc(*'XVID')
out = cv2.VideoWriter('motion_output.avi', fourcc, 20.0, (frame_width, frame_height))

# Motion event counter
motion_counter = 0

# -----------------------------
# Step 4: Process frames
# -----------------------------
frame_count = 0
while True:
    ret, frame = cap.read()
    if not ret:
        print("End of video or cannot fetch frame.")
        break

    frame_count += 1

    # Resize frame (optional, speed up)
    frame = cv2.resize(frame, (640, 480))

    # Apply background subtractor
    fgmask = fgbg.apply(frame)

    # Threshold to remove shadows (gray regions)
    _, thresh = cv2.threshold(fgmask, 244, 255, cv2.THRESH_BINARY)

    # Noise removal: dilate
    thresh = cv2.dilate(thresh, None, iterations=2)

    # Find contours (motion regions)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    motion_detected = False

    for cnt in contours:
        if cv2.contourArea(cnt) < 800:  # ignore small regions
            continue

        motion_detected = True
        motion_counter += 1

        # Draw bounding box
        (x, y, w, h) = cv2.boundingRect(cnt)
        cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 2)

        # Label
        cv2.putText(frame, "Motion Detected", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)

        # Log event
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] Motion detected! Total events: {motion_counter}")

    # -----------------------------
    # Step 5: Save motion frames
    # -----------------------------
    if motion_detected:
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
        filename = f"motion_frames/motion_{timestamp}_{frame_count}.jpg"
        cv2.imwrite(filename, frame)
        out.write(frame)  # Save frame to motion video

    # -----------------------------
    # Step 6: Display
    # -----------------------------
    cv2.imshow("Original + Motion", frame)
    cv2.imshow("Motion Mask", thresh)

    # Exit on 'q'
    if cv2.waitKey(30) & 0xFF == ord('q'):
        break

# -----------------------------
# Step 7: Cleanup
# -----------------------------
cap.release()
out.release()
cv2.destroyAllWindows()
print("Motion detection finished. Saved frames and video.")
