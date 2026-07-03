import os


class Config:
    # Modo de depuração para mostrar erros na tela, ajudando a identificar problemas rápidos
    DEBUG = True

    # Chave de segurança exigida pelo Flask para formulários e sessões
    SECRET_KEY = "chave_secreta_nexusplay_123"

    # Substitua a string abaixo pela sua Connection String real copiada do painel do Neon
    SQLALCHEMY_DATABASE_URI = "postgresql://neondb_owner:npg_inBqZYsP9M4e@ep-solitary-flower-aix2mfea-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

    # Desativa avisos desnecessários do SQLAlchemy para manter o terminal limpo
    SQLALCHEMY_TRACK_MODIFICATIONS = False
