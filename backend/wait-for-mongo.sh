#!/bin/sh
until nc -z mongodb 27017
do
  echo "Waiting for MongoDB connection..."
  sleep 1
done

npm start