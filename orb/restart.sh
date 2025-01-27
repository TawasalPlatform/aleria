set -ex

docker kill orb-1 || true
docker rm orb-1 || true
docker build -t orb .
docker run --network=host -v ./data:/usr/src/app/data --name orb-1 -d orb && docker logs -f orb-1
