from cryptography.fernet import Fernet
import os

# Load or Generate Key
KEY_FILE = "secret.key"

def load_key():
    if os.path.exists(KEY_FILE):
        with open(KEY_FILE, "rb") as key_file:
            return key_file.read()
    else:
        key = Fernet.generate_key()
        with open(KEY_FILE, "wb") as key_file:
            key_file.write(key)
        return key

key = load_key()
cipher_suite = Fernet(key)

def encrypt_data(data: str) -> str:
    """Encrypts a string and returns the encrypted bytes as a string."""
    if not data: return data
    return cipher_suite.encrypt(data.encode()).decode()

def decrypt_data(data: str) -> str:
    """Decrypts an encrypted string and returns the original string."""
    if not data: return data
    try:
        return cipher_suite.decrypt(data.encode()).decode()
    except Exception as e:
        print(f"Decryption failed: {e}")
        return "[Encrypted Content]"
