FROM nginx:alpine
COPY template/ /usr/share/nginx/html/
RUN chmod -R a+rX /usr/share/nginx/html