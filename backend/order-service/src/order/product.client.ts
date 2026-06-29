import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

/**
 * Shape of a product as returned by the product-service.
 * Kept local to the order-service so the two services stay decoupled
 * (no shared package) — only the fields we actually consume are typed.
 */
export interface RemoteProduct {
  id: string;
  sku: string;
  name: string;
  price: number;
  currency: string;
  stock: number;
}

/**
 * Thin HTTP client wrapping all inter-service calls to the product-service.
 * This is the inter-microservice communication boundary for the order flow.
 */
@Injectable()
export class ProductClient {
  private readonly logger = new Logger(ProductClient.name);
  private readonly baseUrl: string;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    this.baseUrl =
      this.config.get<string>('PRODUCT_SERVICE_URL') ??
      'http://localhost:3001/api';
  }

  /** Fetch a single product; returns null when the product does not exist. */
  async getProduct(id: string): Promise<RemoteProduct | null> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<RemoteProduct>(`${this.baseUrl}/products/${id}`),
      );
      return data;
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === 404) {
        return null;
      }
      this.logger.error(
        `Failed to fetch product ${id} from product-service`,
        axiosError.message,
      );
      throw new ServiceUnavailableException(
        'Product service is unavailable. Please try again later.',
      );
    }
  }

  /** Reserve stock for an order line by decrementing it on the product-service. */
  async decrementStock(id: string, quantity: number): Promise<RemoteProduct> {
    try {
      const { data } = await firstValueFrom(
        this.http.post<RemoteProduct>(
          `${this.baseUrl}/products/${id}/decrement-stock`,
          { quantity },
        ),
      );
      return data;
    } catch (error) {
      const axiosError = error as AxiosError;
      this.logger.error(
        `Failed to decrement stock for product ${id}`,
        axiosError.message,
      );
      throw new ServiceUnavailableException(
        'Could not reserve product stock. Please try again later.',
      );
    }
  }
}
