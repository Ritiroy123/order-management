from pydantic import BaseModel, EmailStr, field_validator
from typing import List, Optional
from datetime import datetime


class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str

class CustomerResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    class Config:
        from_attributes = True


class ProductCreate(BaseModel):
    name: str
    sku: str
    price: float
    quantity: int

    @field_validator('price')
    @classmethod
    def price_non_negative(cls, v):
        if v < 0:
            raise ValueError('Price cannot be negative')
        return v

    @field_validator('quantity')
    @classmethod
    def quantity_non_negative(cls, v):
        if v < 0:
            raise ValueError('Quantity cannot be negative')
        return v

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None

class ProductResponse(BaseModel):
    id: int
    name: str
    sku: str
    price: float
    quantity: int
    class Config:
        from_attributes = True


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int

    @field_validator('quantity')
    @classmethod
    def quantity_at_least_one(cls, v):
        if v <= 0:
            raise ValueError('Quantity must be at least 1')
        return v

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    product: ProductResponse
    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemCreate]

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    total_amount: float
    status: str
    created_at: datetime
    customer: CustomerResponse
    items: List[OrderItemResponse]
    class Config:
        from_attributes = True
