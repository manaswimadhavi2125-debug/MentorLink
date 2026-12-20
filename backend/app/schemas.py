from datetime import datetime
from typing import Literal
from pydantic import BaseModel, EmailStr, ConfigDict, Field

class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal["student", "mentor"]

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserPublic(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    bio: str = ""
    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic

class SessionCreate(BaseModel):
    mentor_id: int
    topic: str = Field(min_length=3, max_length=200)
    scheduled_at: datetime

class SessionPublic(BaseModel):
    id: int
    topic: str
    scheduled_at: datetime
    status: str
    mentor_id: int
    student_id: int
    model_config = ConfigDict(from_attributes=True)
