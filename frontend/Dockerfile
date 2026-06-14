FROM nginx:alpine

# Copia o HTML para o diretório padrão do nginx
COPY index.html /usr/share/nginx/html/index.html

# Copia configuração customizada do nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
