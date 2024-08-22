#!/bin/bash

# ANSI color codes
RED='\033[0;31m'
NC='\033[0m' # No Color

# Define arrays to store environment variable keys and values from each file
example_env_keys=()
example_env_values=()
env_keys=()

# Read the environment variables from .env.example and store their keys and values in the respective arrays
while IFS='=' read -r key value; do
    example_env_keys+=("$key")
    example_env_values+=("$value")
done < .env.example

# Read the environment variables from .env and store their keys in the 'env_keys' array
while IFS='=' read -r key value; do
    env_keys+=("$key")
done < .env

# Check each environment variable key in 'example_env_keys' and see if it exists in 'env_keys',
# if not, retrieve the corresponding value from 'example_env_values' and display a warning with color
for i in "${!example_env_keys[@]}"; do
    if [[ ! " ${env_keys[@]} " =~ " ${example_env_keys[$i]} " ]]; then
        echo "${RED}– ERROR: ${example_env_keys[$i]}=${example_env_values[$i]} is missing in .env${NC}"
    fi
done
