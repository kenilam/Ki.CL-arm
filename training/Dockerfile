FROM python:3.12-slim

# Cloud Run mounts the L4's driver under /usr/local/nvidia, as it did for the spike's image.
ENV NVIDIA_DRIVER_CAPABILITIES=compute,utility PATH=/usr/local/nvidia/bin:$PATH

WORKDIR /training

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ARG ARM_TRAINING_COMMIT
ENV ARM_TRAINING_COMMIT=$ARM_TRAINING_COMMIT

ENTRYPOINT ["python", "-m", "loop"]
