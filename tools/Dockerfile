# syntax=docker/dockerfile:experimental

# Use an official Python runtime as a parent image
FROM python:3.11

# Set the working directory in the container
WORKDIR /app

# Copy the current directory contents into the container at /app
COPY . /app

# Install Miniconda
RUN apt-get update && apt-get install -y wget bzip2
RUN wget https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -O ~/miniconda.sh
RUN bash ~/miniconda.sh -b -p /opt/conda
RUN rm ~/miniconda.sh

# Initialize Conda
ENV PATH="/opt/conda/bin:$PATH"
RUN conda init bash
RUN conda config --set auto_activate_base false

# Create and activate the Conda environment
RUN conda env create -f environment.yml
RUN echo "source activate aleria-tools" > ~/.bashrc
ENV PATH /opt/conda/envs/aleria-tools/bin:$PATH

# Install Poetry
RUN pip install poetry

# Install project dependencies
RUN --mount=type=cache,target=/root/.cache/pypoetry/cache \
    --mount=type=cache,target=/root/.cache/pypoetry/artifacts \
    poetry install

VOLUME ["/root/.cache/huggingface"]

# For development environment
# RUN conda env create -f environment.dev.yml
# RUN echo "source activate aleria-dev" > ~/.bashrc
# ENV PATH /opt/conda/envs/aleria-dev/bin:$PATH

# Install project dependencies for development
# RUN poetry install

# Make port 80 available to the world outside this container
EXPOSE 8888

# Define environment variable
ENV NAME World

# Run app.py when the container launches
CMD ["poetry", "run", "aleria-tools"]
