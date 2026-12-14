/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Kicl_ArmFloorReserveMutationVariables = Exact<{ [key: string]: never; }>;


export type Kicl_ArmFloorReserveMutation = { armFloorReserve: { id: string } };

export type Kicl_ArmCapacityChangedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type Kicl_ArmCapacityChangedSubscription = { armCapacityChanged: { id: string, free: number, slots: number } };


export const Kicl_ArmFloorReserveDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"kicl_armFloorReserve"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"armFloorReserve"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<Kicl_ArmFloorReserveMutation, Kicl_ArmFloorReserveMutationVariables>;
export const Kicl_ArmCapacityChangedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"kicl_armCapacityChanged"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"armCapacityChanged"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"free"}},{"kind":"Field","name":{"kind":"Name","value":"slots"}}]}}]}}]} as unknown as DocumentNode<Kicl_ArmCapacityChangedSubscription, Kicl_ArmCapacityChangedSubscriptionVariables>;